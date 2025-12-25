<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiModel;
use App\Models\PromptImprovement;
use App\Services\AiService;
use App\Services\WebScraperService;
use App\Services\PerplexityService;
use App\Services\McpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class PromptController extends Controller
{
    public function __construct(
        protected AiService $aiService,
        protected WebScraperService $webScraperService,
        protected PerplexityService $perplexityService,
        protected McpService $mcpService
    ) {}

    public function improve(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'prompt' => 'required|string|min:10|max:5000',
            'model_id' => 'nullable|exists:ai_models,id',
            'website_url' => 'nullable|url|max:500',
            'enable_web_search' => 'nullable|boolean',
            'files' => 'nullable|array|max:5',
            'files.*' => 'file|max:10240', // 10MB max per file
            'mcp_server_url' => 'nullable|url',
            'mcp_api_key' => 'nullable|string',
            'mcp_tool' => 'nullable|string',
            'mcp_params' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $model = $request->model_id
                ? AiModel::with('provider')->findOrFail($request->model_id)
                : AiModel::with('provider')->where('is_default', true)->firstOrFail();

            if (!$model->provider->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'The selected AI provider is currently unavailable.',
                ], 503);
            }

            // Build context from additional inputs
            $context = $this->buildContext($request);

            $improvedPrompt = $this->aiService->improvePrompt($request->prompt, $model, $context);

            $improvement = PromptImprovement::create([
                'original_prompt' => $request->prompt,
                'improved_prompt' => $improvedPrompt,
                'model_id' => $model->id,
                'ip_address' => $request->ip(),
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $improvement->id,
                    'original_prompt' => $improvement->original_prompt,
                    'improved_prompt' => $improvement->improved_prompt,
                    'model' => [
                        'id' => $model->id,
                        'name' => $model->name,
                        'provider' => $model->provider->name,
                    ],
                    'context_used' => [
                        'web_search' => !empty($context['web_research']),
                        'website_import' => !empty($context['website_analysis']),
                        'files' => !empty($context['images']) || !empty($context['file_contents']),
                        'mcp' => !empty($context['mcp_context']),
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Build context from additional inputs
     */
    protected function buildContext(Request $request): array
    {
        $context = [];

        // Web search via Perplexity
        if ($request->boolean('enable_web_search') && $this->perplexityService->isConfigured()) {
            try {
                $context['web_research'] = $this->perplexityService->enhanceWithResearch($request->prompt);
            } catch (\Exception $e) {
                // Non-blocking, continue without web search
            }
        }

        // Website import
        if ($request->filled('website_url')) {
            try {
                $scrapedData = $this->webScraperService->scrapeUrl($request->website_url);
                $context['website_analysis'] = $this->webScraperService->formatAsContext($scrapedData);
            } catch (\Exception $e) {
                // Non-blocking, continue without website analysis
            }
        }

        // Process uploaded files
        if ($request->hasFile('files')) {
            $this->processFiles($request->file('files'), $context);
        }

        // MCP integration
        if ($request->filled('mcp_server_url') && $request->filled('mcp_tool')) {
            try {
                $mcpResult = $this->mcpService->callMcp(
                    $request->mcp_server_url,
                    $request->mcp_tool,
                    $request->mcp_params ?? [],
                    $request->mcp_api_key
                );
                $context['mcp_context'] = $this->mcpService->formatAsContext($mcpResult, $request->mcp_tool);
            } catch (\Exception $e) {
                // Non-blocking, continue without MCP
            }
        }

        return $context;
    }

    /**
     * Process uploaded files
     */
    protected function processFiles(array $files, array &$context): void
    {
        $images = [];
        $textContents = [];

        foreach ($files as $file) {
            $mimeType = $file->getMimeType();
            $extension = strtolower($file->getClientOriginalExtension());

            // Image files
            if (str_starts_with($mimeType, 'image/')) {
                $base64 = base64_encode(file_get_contents($file->getRealPath()));
                $images[] = [
                    'mime_type' => $mimeType,
                    'base64' => $base64,
                    'data_url' => "data:{$mimeType};base64,{$base64}",
                    'filename' => $file->getClientOriginalName(),
                ];
            }
            // Text-based files
            elseif (in_array($extension, ['txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'php', 'py', 'rb', 'java', 'go', 'rs', 'vue', 'svelte'])) {
                $content = file_get_contents($file->getRealPath());
                $textContents[] = "### File: {$file->getClientOriginalName()}\n```{$extension}\n{$content}\n```";
            }
            // PDF files (extract text if possible)
            elseif ($extension === 'pdf') {
                // For now, just note the PDF was uploaded
                $textContents[] = "### File: {$file->getClientOriginalName()}\n[PDF document uploaded - content extraction not implemented]";
            }
        }

        if (!empty($images)) {
            $context['images'] = $images;
        }

        if (!empty($textContents)) {
            $context['file_contents'] = implode("\n\n", $textContents);
        }
    }

    /**
     * Scrape a website URL
     */
    public function scrapeWebsite(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'url' => 'required|url|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $this->webScraperService->scrapeUrl($request->url);

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Check service status
     */
    public function getServiceStatus()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'perplexity' => $this->perplexityService->isConfigured(),
            ],
        ]);
    }

    public function getModels()
    {
        $models = AiModel::with('provider')
            ->where('is_active', true)
            ->whereHas('provider', fn($q) => $q->where('is_active', true))
            ->get()
            ->map(fn($model) => [
                'id' => $model->id,
                'name' => $model->name,
                'provider' => $model->provider->name,
                'provider_slug' => $model->provider->slug,
                'is_default' => $model->is_default,
            ]);

        return response()->json([
            'success' => true,
            'data' => $models,
        ]);
    }
}
