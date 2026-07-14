<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use App\Models\ExchangeRate;
use Illuminate\Http\Request;

class ExchangeRateController extends Controller
{
    // GET /api/merchant/exchange-rate
    public function current(Request $request)
    {
        $merchant = $request->user()->merchant;
        $rate = ExchangeRate::where('merchant_id', $merchant->id)->latest()->first();

        if (!$rate) {
            return response()->json(['rate' => 1.00]);
        }

        return response()->json($rate);
    }

    // POST /api/merchant/exchange-rate
    public function update(Request $request)
    {
        $merchant = $request->user()->merchant;

        $data = $request->validate([
            'rate'  => 'required|numeric|min:0.01',
            'type'  => 'nullable|string|max:50',
            'notes' => 'nullable|string',
        ]);

        $rate = ExchangeRate::create([
            'merchant_id' => $merchant->id,
            'rate'        => $data['rate'],
            'type'        => $data['type'] ?? 'paralela',
            'notes'       => $data['notes'] ?? null,
        ]);

        return response()->json($rate, 201);
    }

    // GET /api/merchant/exchange-rate/history
    public function history(Request $request)
    {
        $merchant = $request->user()->merchant;
        $history  = ExchangeRate::where('merchant_id', $merchant->id)->latest()->take(30)->get();
        return response()->json($history);
    }
}