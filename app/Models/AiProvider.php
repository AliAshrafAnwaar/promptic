<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AiProvider extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'api_key_env',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function models()
    {
        return $this->hasMany(AiModel::class, 'provider_id');
    }

    public function getApiKey()
    {
        return env($this->api_key_env);
    }
}
