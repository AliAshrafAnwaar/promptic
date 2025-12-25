<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class McpService
{
    /**
     * Call a custom MCP server
     */
    public function callMcp(string $serverUrl, string $tool, array $params = [], ?string $apiKey = null): array
    {
        if (empty($serverUrl)) {
            throw new \Exception('MCP server URL is required');
        }

        // Normalize URL
        $serverUrl = rtrim($serverUrl, '/');

        $headers = [
            'Content-Type' => 'application/json',
        ];

        if ($apiKey) {
            $headers['Authorization'] = "Bearer {$apiKey}";
        }

        try {
            // Call the MCP tool endpoint
            $response = Http::withHeaders($headers)
                ->timeout(30)
                ->post("{$serverUrl}/tools/{$tool}", [
                    'params' => $params,
                ]);

            if ($response->failed()) {
                throw new \Exception("MCP call failed: " . $response->body());
            }

            return $response->json();
        } catch (\Exception $e) {
            throw new \Exception("MCP connection error: " . $e->getMessage());
        }
    }

    /**
     * List available tools from an MCP server
     */
    public function listTools(string $serverUrl, ?string $apiKey = null): array
    {
        $serverUrl = rtrim($serverUrl, '/');

        $headers = [
            'Content-Type' => 'application/json',
        ];

        if ($apiKey) {
            $headers['Authorization'] = "Bearer {$apiKey}";
        }

        try {
            $response = Http::withHeaders($headers)
                ->timeout(10)
                ->get("{$serverUrl}/tools");

            if ($response->failed()) {
                throw new \Exception("Failed to list MCP tools: " . $response->body());
            }

            return $response->json('tools') ?? [];
        } catch (\Exception $e) {
            throw new \Exception("MCP connection error: " . $e->getMessage());
        }
    }

    /**
     * Validate MCP server connection
     */
    public function validateConnection(string $serverUrl, ?string $apiKey = null): bool
    {
        try {
            $this->listTools($serverUrl, $apiKey);
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Format MCP result as context for AI
     */
    public function formatAsContext(array $result, string $toolName): string
    {
        $context = "## MCP Tool Result ({$toolName})\n\n";
        
        if (isset($result['content'])) {
            $context .= $result['content'];
        } elseif (isset($result['data'])) {
            $context .= json_encode($result['data'], JSON_PRETTY_PRINT);
        } else {
            $context .= json_encode($result, JSON_PRETTY_PRINT);
        }
        
        return $context . "\n";
    }
}
