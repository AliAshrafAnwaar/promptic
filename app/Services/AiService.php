<?php

namespace App\Services;

use App\Models\AiModel;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class AiService
{
    protected string $systemPrompt = <<<PROMPT
You are an expert prompt engineer specializing in website development specifications. Your task is to transform rough, vague website ideas into clear, detailed, and actionable prompts that can be used with AI coding assistants to build websites.

When improving a prompt, you should:
1. **Clarify the purpose**: Identify the main goal of the website
2. **Define the target audience**: Who will use this website?
3. **Specify key features**: List the essential functionality needed
4. **Suggest the tech stack**: Recommend appropriate technologies
5. **Describe the visual style**: Define the aesthetic and UI approach
6. **Structure the content**: Outline the main pages/sections
7. **Include technical requirements**: Performance, responsiveness, accessibility

Output format:
- Start with a brief summary of what the website will be
- List features as bullet points
- Be specific but concise
- Make it ready to paste into an AI coding assistant

Do NOT include any explanations or meta-commentary. Just output the improved prompt directly.
PROMPT;

    /**
     * Improve prompt with optional additional context
     */
    public function improvePrompt(string $originalPrompt, AiModel $model, array $context = []): string
    {
        $provider = $model->provider;
        $apiKey = $provider->getApiKey();

        if (empty($apiKey)) {
            throw new \Exception("API key not configured for {$provider->name}");
        }

        // Build full prompt with context
        $fullPrompt = $this->buildFullPrompt($originalPrompt, $context);

        // Check if we have images for vision-capable models
        $images = $context['images'] ?? [];

        return match ($provider->slug) {
            'openai' => $this->callOpenAI($fullPrompt, $model->model_id, $apiKey, $images),
            'anthropic' => $this->callAnthropic($fullPrompt, $model->model_id, $apiKey, $images),
            'google' => $this->callGoogle($fullPrompt, $model->model_id, $apiKey, $images),
            'deepseek' => $this->callDeepSeek($fullPrompt, $model->model_id, $apiKey),
            default => throw new \Exception("Unknown provider: {$provider->slug}"),
        };
    }

    /**
     * Build full prompt with additional context
     */
    protected function buildFullPrompt(string $originalPrompt, array $context): string
    {
        $parts = [];

        // Add web research context
        if (!empty($context['web_research'])) {
            $parts[] = $context['web_research'];
        }

        // Add website analysis context
        if (!empty($context['website_analysis'])) {
            $parts[] = $context['website_analysis'];
        }

        // Add file content context
        if (!empty($context['file_contents'])) {
            $parts[] = "## Uploaded Files Content\n\n" . $context['file_contents'];
        }

        // Add MCP context
        if (!empty($context['mcp_context'])) {
            $parts[] = $context['mcp_context'];
        }

        // Add the main prompt
        $parts[] = "## User's Website Idea\n\n" . $originalPrompt;

        return implode("\n\n---\n\n", $parts);
    }

    protected function callOpenAI(string $prompt, string $modelId, string $apiKey, array $images = []): string
    {
        $userContent = [];
        
        // Add text content
        $userContent[] = [
            'type' => 'text',
            'text' => "Improve this website idea into a detailed prompt:\n\n{$prompt}",
        ];
        
        // Add images if provided (vision-capable models)
        foreach ($images as $image) {
            $userContent[] = [
                'type' => 'image_url',
                'image_url' => [
                    'url' => $image['data_url'],
                ],
            ];
        }

        $response = Http::withHeaders([
            'Authorization' => "Bearer {$apiKey}",
            'Content-Type' => 'application/json',
        ])->timeout(90)->post('https://api.openai.com/v1/chat/completions', [
            'model' => $modelId,
            'messages' => [
                ['role' => 'system', 'content' => $this->systemPrompt],
                ['role' => 'user', 'content' => $userContent],
            ],
            'max_tokens' => 4000,
            'temperature' => 0.7,
        ]);

        if ($response->failed()) {
            throw new \Exception("OpenAI API error: " . $response->body());
        }

        return $response->json('choices.0.message.content');
    }

    protected function callAnthropic(string $prompt, string $modelId, string $apiKey, array $images = []): string
    {
        $userContent = [];
        
        // Add images first if provided
        foreach ($images as $image) {
            $userContent[] = [
                'type' => 'image',
                'source' => [
                    'type' => 'base64',
                    'media_type' => $image['mime_type'],
                    'data' => $image['base64'],
                ],
            ];
        }
        
        // Add text content
        $userContent[] = [
            'type' => 'text',
            'text' => "Improve this website idea into a detailed prompt:\n\n{$prompt}",
        ];

        $response = Http::withHeaders([
            'x-api-key' => $apiKey,
            'Content-Type' => 'application/json',
            'anthropic-version' => '2023-06-01',
        ])->timeout(90)->post('https://api.anthropic.com/v1/messages', [
            'model' => $modelId,
            'max_tokens' => 4000,
            'system' => $this->systemPrompt,
            'messages' => [
                ['role' => 'user', 'content' => $userContent],
            ],
        ]);

        if ($response->failed()) {
            throw new \Exception("Anthropic API error: " . $response->body());
        }

        return $response->json('content.0.text');
    }

    protected function callGoogle(string $prompt, string $modelId, string $apiKey, array $images = []): string
    {
        $parts = [];
        
        // Add text content
        $parts[] = ['text' => $this->systemPrompt . "\n\nImprove this website idea into a detailed prompt:\n\n{$prompt}"];
        
        // Add images if provided
        foreach ($images as $image) {
            $parts[] = [
                'inline_data' => [
                    'mime_type' => $image['mime_type'],
                    'data' => $image['base64'],
                ],
            ];
        }

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->timeout(90)->post("https://generativelanguage.googleapis.com/v1beta/models/{$modelId}:generateContent?key={$apiKey}", [
            'contents' => [
                ['parts' => $parts],
            ],
            'generationConfig' => [
                'maxOutputTokens' => 4000,
                'temperature' => 0.7,
            ],
        ]);

        if ($response->failed()) {
            throw new \Exception("Google API error: " . $response->body());
        }

        return $response->json('candidates.0.content.parts.0.text');
    }

    protected function callDeepSeek(string $prompt, string $modelId, string $apiKey): string
    {
        $response = Http::withHeaders([
            'Authorization' => "Bearer {$apiKey}",
            'Content-Type' => 'application/json',
        ])->timeout(90)->post('https://api.deepseek.com/chat/completions', [
            'model' => $modelId,
            'messages' => [
                ['role' => 'system', 'content' => $this->systemPrompt],
                ['role' => 'user', 'content' => "Improve this website idea into a detailed prompt:\n\n{$prompt}"],
            ],
            'max_tokens' => 4000,
            'temperature' => 0.7,
        ]);

        if ($response->failed()) {
            throw new \Exception("DeepSeek API error: " . $response->body());
        }

        return $response->json('choices.0.message.content');
    }
}
