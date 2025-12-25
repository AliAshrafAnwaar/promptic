<?php

namespace Database\Seeders;

use App\Models\AiProvider;
use App\Models\AiModel;
use Illuminate\Database\Seeder;

class AiProviderSeeder extends Seeder
{
    public function run(): void
    {
        $providers = [
            [
                'name' => 'OpenAI',
                'slug' => 'openai',
                'api_key_env' => 'OPENAI_API_KEY',
                'models' => [
                    ['name' => 'GPT-5', 'model_id' => 'gpt-5', 'is_default' => false],
                    ['name' => 'GPT-5 Mini', 'model_id' => 'gpt-5-mini', 'is_default' => false],
                    ['name' => 'GPT-4.1', 'model_id' => 'gpt-4.1', 'is_default' => false],
                    ['name' => 'GPT-4.1 Mini', 'model_id' => 'gpt-4.1-mini', 'is_default' => false],
                    ['name' => 'GPT-4o', 'model_id' => 'gpt-4o', 'is_default' => false],
                    ['name' => 'GPT-4o Mini', 'model_id' => 'gpt-4o-mini', 'is_default' => false],
                    ['name' => 'GPT-4 Turbo', 'model_id' => 'gpt-4-turbo', 'is_default' => false],
                    ['name' => 'o3 Mini (Reasoning)', 'model_id' => 'o3-mini', 'is_default' => false],
                ],
            ],
            [
                'name' => 'Anthropic',
                'slug' => 'anthropic',
                'api_key_env' => 'ANTHROPIC_API_KEY',
                'models' => [
                    ['name' => 'Claude 3.7 Sonnet', 'model_id' => 'claude-3.7-sonnet', 'is_default' => false],
                    ['name' => 'Claude 3.5 Sonnet', 'model_id' => 'claude-3.5-sonnet', 'is_default' => false],
                    ['name' => 'Claude 3.5 Haiku', 'model_id' => 'claude-3.5-haiku', 'is_default' => false],
                    ['name' => 'Claude 3.5 Sonnet', 'model_id' => 'claude-3-5-sonnet-20241022', 'is_default' => false],
                    ['name' => 'Claude 3.5 Haiku', 'model_id' => 'claude-3-5-haiku-20241022', 'is_default' => true],
                    ['name' => 'Claude 3 Opus', 'model_id' => 'claude-3-opus-20240229', 'is_default' => false],
                ],
            ],
            [
                'name' => 'Google',
                'slug' => 'google',
                'api_key_env' => 'GOOGLE_API_KEY',
                'models' => [
                    ['name' => 'Gemini 3 Pro (Preview)', 'model_id' => 'gemini-3-pro-preview', 'is_default' => false],
                    ['name' => 'Gemini 3 Pro Image (Preview)', 'model_id' => 'gemini-3-pro-image-preview', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Pro', 'model_id' => 'gemini-2.5-pro', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Flash', 'model_id' => 'gemini-2.5-flash', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Flash Lite', 'model_id' => 'gemini-2.5-flash-lite', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Flash Image', 'model_id' => 'gemini-2.5-flash-image', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Flash (Preview 09-2025)', 'model_id' => 'gemini-2.5-flash-preview-09-2025', 'is_default' => false],
                    ['name' => 'Gemini 2.5 Pro (Preview TTS)', 'model_id' => 'gemini-2.5-pro-preview-tts', 'is_default' => false],

                    ['name' => 'Gemini 1.5 Pro (Latest)', 'model_id' => 'gemini-1.5-pro-latest', 'is_default' => false],
                    ['name' => 'Gemini 1.5 Flash (Latest)', 'model_id' => 'gemini-1.5-flash-latest', 'is_default' => false],
                ],
            ],
            [
                'name' => 'DeepSeek',
                'slug' => 'deepseek',
                'api_key_env' => 'DEEPSEEK_API_KEY',
                'models' => [
                    ['name' => 'DeepSeek Chat', 'model_id' => 'deepseek-chat', 'is_default' => false],
                    ['name' => 'DeepSeek Reasoner', 'model_id' => 'deepseek-reasoner', 'is_default' => false],
                    ['name' => 'DeepSeek Coder', 'model_id' => 'deepseek-coder', 'is_default' => false],
                ],
            ],
        ];

        foreach ($providers as $providerData) {
            $models = $providerData['models'];
            unset($providerData['models']);

            $provider = AiProvider::updateOrCreate(
                ['slug' => $providerData['slug']],
                $providerData
            );

            foreach ($models as $modelData) {
                AiModel::updateOrCreate(
                    [
                        'provider_id' => $provider->id,
                        'model_id' => $modelData['model_id'],
                    ],
                    [
                        'name' => $modelData['name'],
                        'is_default' => $modelData['is_default'] ?? false,
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
