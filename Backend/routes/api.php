<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\Admin\AdminCategoryController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminOrderController;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES — No authentication needed
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

Route::get('/categories',          [CategoryController::class, 'index']);
Route::get('/products',             [ProductController::class, 'index']);
Route::get('/products/{slug}',      [ProductController::class, 'show']);

/*
|--------------------------------------------------------------------------
| AUTHENTICATED CUSTOMER ROUTES
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Cart
    Route::get('/cart',            [CartController::class, 'index']);
    Route::post('/cart',           [CartController::class, 'store']);
    Route::put('/cart/{cart}',     [CartController::class, 'update']);
    Route::delete('/cart/{cart}',  [CartController::class, 'destroy']);

    // Orders
    Route::post('/orders',        [OrderController::class, 'store']);
    Route::get('/orders',         [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
});

/*
|--------------------------------------------------------------------------
| ADMIN ROUTES — auth:sanctum + admin middleware
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // Dashboard Stats
    Route::get('/dashboard/stats', [AdminOrderController::class, 'stats']);

    // Category CRUD
    Route::get('/categories',             [AdminCategoryController::class, 'index']);
    Route::post('/categories',            [AdminCategoryController::class, 'store']);
    Route::get('/categories/{category}',   [AdminCategoryController::class, 'show']);
    Route::post('/categories/{category}',  [AdminCategoryController::class, 'update']);  // POST with _method=PUT for file upload
    Route::delete('/categories/{category}',[AdminCategoryController::class, 'destroy']);

    // Product CRUD
    Route::get('/products',            [AdminProductController::class, 'index']);
    Route::post('/products',           [AdminProductController::class, 'store']);
    Route::get('/products/{product}',   [AdminProductController::class, 'show']);
    Route::post('/products/{product}',  [AdminProductController::class, 'update']);  // POST with _method=PUT for file upload
    Route::delete('/products/{product}',[AdminProductController::class, 'destroy']);

    // Order Management
    Route::get('/orders',                       [AdminOrderController::class, 'index']);
    Route::get('/orders/{order}',               [AdminOrderController::class, 'show']);
    Route::patch('/orders/{order}/status',      [AdminOrderController::class, 'updateStatus']);
});