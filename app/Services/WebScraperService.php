<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class WebScraperService
{
    /**
     * Fetch and extract content from a website URL
     */
    public function scrapeUrl(string $url): array
    {
        // Validate URL
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            throw new \Exception('Invalid URL provided');
        }

        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                ])
                ->get($url);

            if ($response->failed()) {
                throw new \Exception("Failed to fetch URL: HTTP {$response->status()}");
            }

            $html = $response->body();
            
            return [
                'url' => $url,
                'title' => $this->extractTitle($html),
                'meta_description' => $this->extractMetaDescription($html),
                'headings' => $this->extractHeadings($html),
                'text_content' => $this->extractTextContent($html),
                'links' => $this->extractLinks($html, $url),
                'images' => $this->extractImages($html),
                'tech_stack' => $this->detectTechStack($html),
            ];
        } catch (\Exception $e) {
            throw new \Exception("Failed to scrape website: " . $e->getMessage());
        }
    }

    protected function extractTitle(string $html): ?string
    {
        preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $matches);
        return isset($matches[1]) ? trim(html_entity_decode($matches[1])) : null;
    }

    protected function extractMetaDescription(string $html): ?string
    {
        preg_match('/<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)["\'][^>]*>/is', $html, $matches);
        if (!isset($matches[1])) {
            preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']description["\'][^>]*>/is', $html, $matches);
        }
        return isset($matches[1]) ? trim(html_entity_decode($matches[1])) : null;
    }

    protected function extractHeadings(string $html): array
    {
        $headings = [];
        preg_match_all('/<h([1-6])[^>]*>(.*?)<\/h\1>/is', $html, $matches, PREG_SET_ORDER);
        
        foreach (array_slice($matches, 0, 20) as $match) {
            $headings[] = [
                'level' => (int) $match[1],
                'text' => trim(strip_tags($match[2])),
            ];
        }
        
        return $headings;
    }

    protected function extractTextContent(string $html): string
    {
        // Remove script and style elements
        $html = preg_replace('/<script[^>]*>.*?<\/script>/is', '', $html);
        $html = preg_replace('/<style[^>]*>.*?<\/style>/is', '', $html);
        $html = preg_replace('/<nav[^>]*>.*?<\/nav>/is', '', $html);
        $html = preg_replace('/<footer[^>]*>.*?<\/footer>/is', '', $html);
        
        // Get text content
        $text = strip_tags($html);
        $text = preg_replace('/\s+/', ' ', $text);
        $text = trim($text);
        
        // Limit to first 3000 characters
        return mb_substr($text, 0, 3000);
    }

    protected function extractLinks(string $html, string $baseUrl): array
    {
        $links = [];
        preg_match_all('/<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)<\/a>/is', $html, $matches, PREG_SET_ORDER);
        
        $parsedBase = parse_url($baseUrl);
        $baseHost = $parsedBase['host'] ?? '';
        
        foreach (array_slice($matches, 0, 30) as $match) {
            $href = $match[1];
            $text = trim(strip_tags($match[2]));
            
            if (empty($text) || strlen($text) > 100) continue;
            if (str_starts_with($href, '#') || str_starts_with($href, 'javascript:')) continue;
            
            $links[] = [
                'href' => $href,
                'text' => $text,
                'is_internal' => str_contains($href, $baseHost) || str_starts_with($href, '/'),
            ];
        }
        
        return $links;
    }

    protected function extractImages(string $html): array
    {
        $images = [];
        preg_match_all('/<img[^>]+src=["\']([^"\']+)["\'][^>]*>/is', $html, $matches);
        
        foreach (array_slice($matches[1], 0, 10) as $src) {
            if (!str_starts_with($src, 'data:')) {
                $images[] = $src;
            }
        }
        
        return $images;
    }

    protected function detectTechStack(string $html): array
    {
        $stack = [];
        
        // Framework detection patterns
        $patterns = [
            'React' => ['react', '_next', '__NEXT_DATA__', 'data-reactroot'],
            'Vue.js' => ['vue', '__VUE__', 'data-v-'],
            'Angular' => ['ng-', 'angular', '_ngcontent'],
            'Svelte' => ['svelte'],
            'Next.js' => ['_next', '__NEXT_DATA__'],
            'Nuxt.js' => ['__NUXT__', '_nuxt'],
            'WordPress' => ['wp-content', 'wp-includes'],
            'Shopify' => ['shopify', 'cdn.shopify'],
            'Wix' => ['wix.com', 'parastorage'],
            'Webflow' => ['webflow'],
            'Bootstrap' => ['bootstrap'],
            'Tailwind CSS' => ['tailwind'],
            'jQuery' => ['jquery'],
        ];
        
        foreach ($patterns as $tech => $keywords) {
            foreach ($keywords as $keyword) {
                if (stripos($html, $keyword) !== false) {
                    $stack[] = $tech;
                    break;
                }
            }
        }
        
        return array_unique($stack);
    }

    /**
     * Format scraped data as context for AI
     */
    public function formatAsContext(array $data): string
    {
        $context = "## Existing Website Analysis\n\n";
        $context .= "**URL:** {$data['url']}\n";
        
        if ($data['title']) {
            $context .= "**Title:** {$data['title']}\n";
        }
        
        if ($data['meta_description']) {
            $context .= "**Description:** {$data['meta_description']}\n";
        }
        
        if (!empty($data['tech_stack'])) {
            $context .= "**Detected Tech Stack:** " . implode(', ', $data['tech_stack']) . "\n";
        }
        
        if (!empty($data['headings'])) {
            $context .= "\n### Page Structure (Headings):\n";
            foreach (array_slice($data['headings'], 0, 10) as $h) {
                $context .= str_repeat('  ', $h['level'] - 1) . "- {$h['text']}\n";
            }
        }
        
        if (!empty($data['links'])) {
            $internalLinks = array_filter($data['links'], fn($l) => $l['is_internal']);
            if (!empty($internalLinks)) {
                $context .= "\n### Navigation/Pages:\n";
                foreach (array_slice($internalLinks, 0, 10) as $link) {
                    $context .= "- {$link['text']}\n";
                }
            }
        }
        
        if ($data['text_content']) {
            $context .= "\n### Main Content Preview:\n";
            $context .= mb_substr($data['text_content'], 0, 1000) . "...\n";
        }
        
        return $context;
    }
}
