<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Merchant;
use App\Models\Rider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Exception;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name'         => 'required|string|max:255',
            'email'        => 'required|email|unique:users',
            'password'     => 'required|string|min:8|confirmed',
            'role'         => 'required|in:client,merchant,rider',
            'phone'        => 'nullable|string|max:20',
            'store_name'   => 'required_if:role,merchant|string|max:255',
            'category'     => 'required_if:role,merchant|string|max:100',
            'city'         => 'required_if:role,merchant,rider|string|max:100',
            'vehicle_type' => 'required_if:role,rider|in:moto,bicicleta,carro,a-pie',
        ]);

        try {
            $user = User::create([
                'name'     => $request->name,
                'email'    => $request->email,
                'password' => Hash::make($request->password),
                'role'     => $request->role,
                'phone'    => $request->phone,
            ]);

            if ($user->role === 'merchant') {
                Merchant::create([
                    'user_id'             => $user->id,
                    'store_name'          => $request->store_name,
                    'category'            => $request->category,
                    'city'                => $request->city,
                    'verification_status' => 'pending',
                ]);
            }

            if ($user->role === 'rider') {
                Rider::create([
                    'user_id'             => $user->id,
                    'vehicle_type'        => $request->vehicle_type,
                    'city'                => $request->city,
                    'verification_status' => 'pending',
                    'status'              => 'inactive',
                ]);
            }

            // Cargar relaciones para que el frontend las reciba
            $user->load('merchant', 'rider');

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message'     => 'Cuenta creada correctamente.',
                'user'        => $user,
                'token'       => $token,
                'token_type'  => 'Bearer',
                'redirect_to' => $this->redirectByRole($user->role),
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'error'   => 'Error interno al registrar el usuario.',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Las credenciales no son correctas.'],
            ]);
        }

        $user->tokens()->delete();

        // Cargar relaciones para que el frontend las reciba
        $user->load('merchant', 'rider');

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message'     => 'Sesión iniciada correctamente.',
            'user'        => $user,
            'token'       => $token,
            'token_type'  => 'Bearer',
            'redirect_to' => $this->redirectByRole($user->role),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada correctamente.'
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        $user->load('merchant', 'rider');
        return response()->json($user);
    }

    protected function redirectByRole(string $role): string
    {
        return match($role) {
            'client'   => '/client/dashboard.html',
            'merchant' => '/merchant/dashboard.html',
            'rider'    => '/rider/dashboard.html',
            'admin'    => '/admin/dashboard.html',
            default    => '/',
        };
    }
}