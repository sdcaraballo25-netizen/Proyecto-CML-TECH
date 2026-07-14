<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExchangeRate extends Model
{
    protected $fillable = [
        'merchant_id',
        'rate',
        'type',
        'notes',
    ];

    protected $casts = [
        'rate' => 'float',
    ];
}