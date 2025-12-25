<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class PerplexityService
{
    protected string $apiKey;
    protected string $baseUrl = 'https://api.perplexity.ai';

    public function __construct()
    {
        $this->apiKey = config('services.perplexity.api_key', env('PERPLEXITY_API_KEY', ''));
    }

    /**
     * Search the web for relevant context about a topic
     */
    public function search(string $query, array $options = []): array
    {
        if (empty($this->apiKey)) {
            throw new \Exception('Perplexity API key not configured');
        }

        $model = $options['model'] ?? 'sonar';
        
        $response = Http::withHeaders([
            'Authorization' => "Bearer {$this->apiKey}",
            'Content-Type' => 'application/json',
        ])->timeout(30)->post("{$this->baseUrl}/chat/completions", [
            'model' => $model,
            'messages' => [
                [
                    'role' => 'system',
                    'content' => 'You are a helpful research assistant. Provide concise, factual information with relevant details about web development, design trends, and technology. Focus on current best practices and modern approaches.',
                ],
                [
                    'role' => 'user',
                    'content' => $query,
                ],
            ],
            'max_tokens' => $options['max_tokens'] ?? 1000,
            'temperature' => $options['temperature'] ?? 0.2,
            'return_citations' => true,
            'return_related_questions' => false,
        ]);

        if ($response->failed()) {
            throw new \Exception("Perplexity API error: " . $response->body());
        }

        $data = $response->json();
        
        return [
            'content' => $data['choices'][0]['message']['content'] ?? '',
            'citations' => $data['citations'] ?? [],
            'model' => $data['model'] ?? $model,
        ];
    }

    /**
     * Enhance a website idea with web research
     */
    public function enhanceWithResearch(string $websiteIdea): string
    {
        $searchQuery = "Current best practices and trends for building: {$websiteIdea}. " .
            "Include modern UI/UX patterns, recommended tech stack, key features, " .
            "and design inspiration sources.";

        try {
            $result = $this->search($searchQuery);
            
            $context = "## Web Research Context\n\n";
            $context .= $result['content'] . "\n";
            
            if (!empty($result['citations'])) {
                $context .= "\n### Sources:\n";
                foreach (array_slice($result['citations'], 0, 5) as $citation) {
                    $context .= "- {$citation}\n";
                }
            }
            
            return $context;
        } catch (\Exception $e) {
            // Return empty context if search fails (non-blocking)
            return '';
        }
    }

    /**
     * Check if Perplexity is configured
     */
    public function isConfigured(): bool
    {
        return !empty($this->apiKey);
    }
}
