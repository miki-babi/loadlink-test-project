<?php

use App\Http\Controllers\ProductController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TransferController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Authenticated user endpoint (Sanctum)
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Public inventory endpoints
Route::get('/products', [ProductController::class, 'index']);
Route::get('/report/shortages', [ReportController::class, 'shortages']);
Route::post('/transfer', [TransferController::class, 'transfer']);
