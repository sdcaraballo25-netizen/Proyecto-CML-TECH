<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MerchantProfileController extends Controller
{
    public function show(Request $request)
    {
        $merchant = $request->user()->merchant;

        if (!$merchant) {
            return response()->json(['message' => 'Perfil de comercio no encontrado'], 404);
        }

        return response()->json($merchant);
    }

    public function update(Request $request)
    {
        $merchant = $request->user()->merchant;

        if (!$merchant) {
            return response()->json(['message' => 'Perfil de comercio no encontrado'], 404);
        }

        $validated = $request->validate([
            'store_name'  => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'category'    => 'nullable|string|max:100',
            'city'        => 'nullable|string|max:100',
            'phone'       => 'nullable|string|max:30',
            'logo'        => 'nullable|image|max:2048',
            'banner'      => 'nullable|image|max:4096',
        ]);

        if ($request->hasFile('logo')) {
            if ($merchant->logo) {
                Storage::disk('public')->delete($merchant->logo);
            }
            $validated['logo'] = $request->file('logo')->store('merchants/logos', 'public');
        }

        if ($request->hasFile('banner')) {
            if ($merchant->banner) {
                Storage::disk('public')->delete($merchant->banner);
            }
            $validated['banner'] = $request->file('banner')->store('merchants/banners', 'public');
        }

        $merchant->update($validated);

        return response()->json([
            'message'  => 'Perfil actualizado correctamente',
            'merchant' => $merchant->fresh(),
        ]);
    }
}