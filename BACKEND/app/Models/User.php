<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    // Helpers de rol
    public function isClient(): bool   { return $this->role === 'client'; }
    public function isMerchant(): bool { return $this->role === 'merchant'; }
    public function isRider(): bool    { return $this->role === 'rider'; }
    public function isAdmin(): bool    { return $this->role === 'admin'; }

    // Relaciones
    public function merchant() { return $this->hasOne(Merchant::class); }
    public function rider()    { return $this->hasOne(Rider::class); }
}