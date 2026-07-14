<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Merchant extends Model
{
    protected $fillable = [
        'user_id',
        'store_name',
        'category',
        'city',
        'phone',
        'description',
        'logo',
        'banner',
        'rif',
        'verification_status',
        'bank_name',
        'bank_account',
        'is_active',
    ];

    protected $appends = ['logo_url', 'banner_url'];

    public function getLogoUrlAttribute()
    {
        return $this->logo ? asset('storage/' . $this->logo) : null;
    }

    public function getBannerUrlAttribute()
    {
        return $this->banner ? asset('storage/' . $this->banner) : null;
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}