<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1) Create Admin User
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'role' => 'admin',
                'password' => 'password',
                'email_verified_at' => now(),
            ]
        );

        // 2) Create 10 Categories
        // Category::factory(10)->create();

        // // 3) Create 50 Customers
        // Customer::factory(50)->create();

        // // 4) Create 100 Products with random categories
        // Product::factory(100)->create();

        // // 5) Create 50 Sales; SaleFactory afterCreating hook will:
        // //    - create 1-5 items per sale
        // //    - decrement product stock in SaleItemFactory
        // //    - compute subtotal, taxes, total
        // Sale::factory(50)->create();

        // // Create 10 Overdue Sales
        // Sale::factory()->count(10)->state(new \Illuminate\Database\Eloquent\Factories\Sequence(
        //     [
        //         'status' => 'confirmed',
        //         'created_at' => now()->subDays(45),
        //         'due_date' => now()->subDays(15), // 15 days overdue
        //     ]
        // ))->create();
    }
}
