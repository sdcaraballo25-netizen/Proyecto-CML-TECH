<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Client\ProductSearchController;
use App\Http\Controllers\Client\OrderController as ClientOrderController;
use App\Http\Controllers\Client\DeliveryRequestController;
use App\Http\Controllers\Merchant\ProductController;
use App\Http\Controllers\Merchant\InventoryController;
use App\Http\Controllers\Merchant\SaleController;
use App\Http\Controllers\Merchant\OrderController as MerchantOrderController;
use App\Http\Controllers\Merchant\ExchangeRateController;
use App\Http\Controllers\Merchant\ReportController;
use App\Http\Controllers\Merchant\MerchantProfileController;
use App\Http\Controllers\Rider\DeliveryController;
use App\Http\Controllers\Rider\EarningsController;
use App\Http\Controllers\Rider\RiderProfileController;
use App\Http\Controllers\Admin\VerificationController;
use App\Http\Controllers\Admin\UserController;

// ── RUTAS PÚBLICAS ────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login',    [AuthController::class, 'login']);
});

// Búsqueda pública de productos (sin login)
Route::get('products/search',  [ProductSearchController::class, 'search']);
Route::get('products/{id}',    [ProductSearchController::class, 'show']);
Route::get('merchants',        [ProductSearchController::class, 'merchants']);
Route::get('merchants/{id}',   [ProductSearchController::class, 'merchantDetail']);

// ── RUTAS AUTENTICADAS ────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);

    // ── CLIENTE ───────────────────────────────────────
    Route::middleware('role:client')->prefix('client')->group(function () {
        Route::get('orders',                         [ClientOrderController::class, 'index']);
        Route::get('orders/{id}',                    [ClientOrderController::class, 'show']);
        Route::post('orders',                        [ClientOrderController::class, 'store']);
        Route::post('delivery-requests',             [DeliveryRequestController::class, 'store']);
        Route::get('delivery-requests',              [DeliveryRequestController::class, 'index']);
        Route::get('delivery-requests/{id}',         [DeliveryRequestController::class, 'show']);
        Route::post('delivery-requests/{id}/cancel', [DeliveryRequestController::class, 'cancel']);
    });

    // ── COMERCIANTE ───────────────────────────────────
    Route::middleware('role:merchant')->prefix('merchant')->group(function () {
        Route::get('profile',               [MerchantProfileController::class, 'show']);
        Route::put('profile',               [MerchantProfileController::class, 'update']);
        Route::post('verification',         [MerchantProfileController::class, 'submitVerification']);

        Route::apiResource('products',      ProductController::class);
        Route::post('products/{id}/toggle', [ProductController::class, 'toggleActive']);

        Route::get('inventory',             [InventoryController::class, 'index']);
        Route::post('inventory/purchase',   [InventoryController::class, 'registerPurchase']);
        Route::get('inventory/low-stock',   [InventoryController::class, 'lowStock']);
        Route::get('inventory/movements',   [InventoryController::class, 'movements']);

        Route::get('sales',                 [SaleController::class, 'index']);
        Route::post('sales',                [SaleController::class, 'store']);
        Route::get('sales/{id}',            [SaleController::class, 'show']);
        Route::get('sales/summary/today',   [SaleController::class, 'todaySummary']);
        Route::get('sales/summary/monthly', [SaleController::class, 'monthlySummary']);

        Route::get('orders',                [MerchantOrderController::class, 'index']);
        Route::get('orders/{id}',           [MerchantOrderController::class, 'show']);
        Route::put('orders/{id}/status',    [MerchantOrderController::class, 'updateStatus']);

        Route::get('exchange-rate',         [ExchangeRateController::class, 'current']);
        Route::post('exchange-rate',        [ExchangeRateController::class, 'update']);
        Route::get('exchange-rate/history', [ExchangeRateController::class, 'history']);

        Route::get('reports/monthly',       [ReportController::class, 'monthly']);
        Route::get('reports/sales',         [ReportController::class, 'salesReport']);
        Route::get('reports/inventory',     [ReportController::class, 'inventoryReport']);
    });

    // ── REPARTIDOR ────────────────────────────────────
    Route::middleware('role:rider')->prefix('rider')->group(function () {
        Route::get('profile',                  [RiderProfileController::class, 'show']);
        Route::put('profile',                  [RiderProfileController::class, 'update']);
        Route::post('verification',            [RiderProfileController::class, 'submitVerification']);
        Route::put('status',                   [RiderProfileController::class, 'updateStatus']);

        Route::get('requests/available',       [DeliveryController::class, 'available']);
        Route::post('requests/{id}/accept',    [DeliveryController::class, 'accept']);
        Route::post('requests/{id}/reject',    [DeliveryController::class, 'reject']);
        Route::put('deliveries/{id}/status',   [DeliveryController::class, 'updateStatus']);
        Route::get('deliveries/active',        [DeliveryController::class, 'active']);
        Route::get('deliveries/history',       [DeliveryController::class, 'history']);

        Route::get('earnings/today',           [EarningsController::class, 'today']);
        Route::get('earnings/weekly',          [EarningsController::class, 'weekly']);
        Route::get('earnings/monthly',         [EarningsController::class, 'monthly']);
        Route::get('earnings/history',         [EarningsController::class, 'history']);
    });

    // ── ADMIN ─────────────────────────────────────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('verifications/pending',       [VerificationController::class, 'pending']);
        Route::post('verifications/{id}/approve', [VerificationController::class, 'approve']);
        Route::post('verifications/{id}/reject',  [VerificationController::class, 'reject']);
        Route::get('users',                       [UserController::class, 'index']);
        Route::put('users/{id}/status',           [UserController::class, 'updateStatus']);
    });
});