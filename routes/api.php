<?php

use App\Http\Controllers\Api\PromptController;
use Illuminate\Support\Facades\Route;

Route::get('/models', [PromptController::class, 'getModels']);
Route::get('/services/status', [PromptController::class, 'getServiceStatus']);
Route::post('/improve-prompt', [PromptController::class, 'improve']);
Route::post('/scrape-website', [PromptController::class, 'scrapeWebsite']);
