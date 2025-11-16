<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement(['physical', 'digital', 'service']);

        return [
            'category_id' => Category::query()->inRandomOrder()->value('id') ?? Category::factory(),
            'sku' => fake()->unique()->bothify('SKU-####??'),
            'name' => fake()->unique()->words(3, true),
            'unit_price' => fake()->randomFloat(2, 5, 500),
            'type' => $type,
            'stock' => $type === 'physical' ? fake()->numberBetween(0, 200) : 0,
        ];
    }
}
