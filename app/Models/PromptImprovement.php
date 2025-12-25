<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromptImprovement extends Model
{
    protected $fillable = [
        'original_prompt',
        'improved_prompt',
        'model_id',
        'ip_address',
    ];

    public function model()
    {
        return $this->belongsTo(AiModel::class, 'model_id');
    }
}
