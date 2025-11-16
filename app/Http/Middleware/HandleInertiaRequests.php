<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role,
                ] : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'message' => $request->session()->get('message'),
                'error' => $request->session()->get('error'),
            ],
            'translations' => function () {
                $locale = app()->getLocale();
                $path = resource_path("lang/{$locale}.json");
                if (file_exists($path)) {
                    return json_decode(file_get_contents($path), true);
                }
                // Fallback to English if file not found
                $path = resource_path('lang/en.json');

                return json_decode(file_get_contents($path), true);
            },
            'exchange_rate' => Cache::remember('dolar_oficial_rate', now()->addHours(6), function () {
                try {
                    // This is the correct API endpoint from dolarapi.com/v1/dolares/oficial
                    $response = Http::withoutVerifying()->get('https://ve.dolarapi.com/v1/dolares/oficial');
                    if ($response->successful()) {
                        return $response->json()['promedio'];
                    }

                    return null; // Handle error case
                } catch (\Exception $e) {
                    Log::error('DolarAPI Error: '.$e->getMessage());

                    return null; // Handle exception case
                }
            }),
        ];
    }
}
