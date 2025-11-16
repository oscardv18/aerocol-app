<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\SaleItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\EloquentFactories\Factory<\App\Models\SaleItem>
 */
class SaleItemFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<\App\Models\SaleItem>
     */
    protected $model = SaleItem::class;

    /**
     * Define the model's default state.
     *
     * We intentionally pick a product (existing or factory) and default the
     * unit_price to the product price. Quantity defaults to 1 and will be
     * adjusted in configure() hooks.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Try to use an existing product, fallback to a new factory instance
        $productId = Product::query()->inRandomOrder()->value('id');

        return [
            'product_id' => $productId ?? Product::factory(),
            'quantity' => 1,
            'unit_price' => 0, // will be filled from product in afterMaking
        ];
    }

    /**
     * Configure the factory.
     *
     * - afterMaking: ensure unit_price is populated from product and clamp quantity to available stock
     * - afterCreating: decrement the product stock by the quantity (MUST requirement)
     */
    public function configure(): static
    {
        return $this
            ->afterMaking(function (SaleItem $item) {
                // Ensure product relation is available
                $product = $item->product()->first();
                if ($product) {
                    // Default unit price to the product's current unit price if not set
                    if (empty($item->unit_price)) {
                        $item->unit_price = $product->unit_price;
                    }

                    // Clamp quantity to available stock (at least 1 if product has stock)
                    $available = max(0, (int) $product->stock);
                    if ($available > 0) {
                        $maxDesired = max(1, min(5, $available));
                        // If quantity is out of reasonable bounds, set a random within availability
                        if ((int) $item->quantity < 1 || (int) $item->quantity > $maxDesired) {
                            $item->quantity = random_int(1, $maxDesired);
                        } else {
                            // Also clamp to available stock
                            $item->quantity = min((int) $item->quantity, $available);
                        }
                    } else {
                        // No stock: force zero quantity to avoid negative stock, will be skipped by consumers
                        $item->quantity = 0;
                    }
                }
            })
            ->afterCreating(function (SaleItem $item) {
                // Decrement product stock by the actual persisted quantity (MUST requirement)
                $product = $item->product()->first();
                if ($product) {
                    $qty = max(0, (int) $item->quantity);
                    if ($qty > 0) {
                        // Prevent negative stock by clamping to current stock
                        $qty = min($qty, max(0, (int) $product->stock));
                        if ($qty > 0) {
                            $product->decrement('stock', $qty);
                        }
                    }
                }
            });
    }
}
