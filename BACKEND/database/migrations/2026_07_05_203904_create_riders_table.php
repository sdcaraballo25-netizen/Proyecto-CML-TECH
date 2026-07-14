<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('vehicle_type')->default('moto');
            $table->string('city')->nullable();
            $table->string('license_plate')->nullable();
            $table->string('id_document')->nullable();
            $table->string('license_document')->nullable();
            $table->string('vehicle_photo')->nullable();
            $table->string('verification_status')->default('pending');
            $table->string('status')->default('inactive');
            $table->decimal('rating', 3, 2)->default(5.00);
            $table->integer('total_deliveries')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riders');
    }
};