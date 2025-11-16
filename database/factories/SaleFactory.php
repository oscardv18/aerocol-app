<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Sale>
 */
class SaleFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<\App\Models\Sale>
     */
    protected $model = Sale::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $customerId = Customer::query()->inRandomOrder()->value('id') ?? Customer::factory();
        $userId = User::query()->inRandomOrder()->value('id') ?? User::factory();

        return [
            'customer_id' => $customerId,
            'user_id' => $userId,
            'status' => fake()->randomElement(['pending', 'confirmed', 'paid']),
            'due_date' => now()->addDays(30),
            'subtotal' => 0,
            'taxes' => 0,
            'total' => 0,
        ];
    }

    /**
     * Configure the factory to create 1-5 SaleItems after a Sale is created,
     * decrement Product stock accordingly (handled by SaleItemFactory),
     * and compute subtotal, taxes, and total based on the created items.
     */
    public function configure(): static
    {
        return $this->afterCreating(function (Sale $sale) {
            // Create between 1 and 5 items for this sale.
            $count = random_int(1, 5);

            for ($i = 0; $i < $count; $i++) {
                // Pick a product with available stock if possible.
                $product = Product::query()
                    ->where('stock', '>', 0)
                    ->inRandomOrder()
                    ->first();

                if (! $product) {
                    // No stock available anywhere; stop adding items.
                    break;
                }

                $maxQty = max(1, min(5, (int) $product->stock));
                $qty = random_int(1, $maxQty);

                // Create via factory to trigger afterCreating hook which decrements stock.
                SaleItem::factory()
                    ->for($sale)
                    ->create([
                        'product_id' => $product->id,
                        'quantity' => $qty,
                        'unit_price' => $product->unit_price,
                    ]);
            }

            // Recalculate totals
            $sale->load('items');
            $subtotal = $sale->items->reduce(function ($carry, $it) {
                return $carry + ((float) $it->unit_price * (int) $it->quantity);
            }, 0.0);

            $taxRate = 0.16; // 16% VAT (adjust if needed)
            $taxes = round($subtotal * $taxRate, 2);
            $total = round($subtotal + $taxes, 2);

            $sale->update([
                'subtotal' => $subtotal,
                'taxes' => $taxes,
                'total' => $total,
            ]);
        });
    }
}
