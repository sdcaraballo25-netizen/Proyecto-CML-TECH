<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'merchant_id',
        'name',
        'description',
        'category',
        'unit',
        'price_usd',
        'margin',
        'stock',
        'min_stock',
        'image',
        'is_active',
    ];

    protected $casts = [
        'price_usd' => 'float',
        'margin'    => 'float',
        'stock'     => 'integer',
        'min_stock' => 'integer',
        'is_active' => 'boolean',
    ];

    public function merchant()
    {
        return $this->belongsTo(Merchant::class);
    }
}