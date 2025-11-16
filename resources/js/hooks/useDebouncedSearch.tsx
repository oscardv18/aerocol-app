import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function useDebouncedSearch(filters: {
    search?: string;
    sort?: string;
    direction?: string;
}) {
    // This state holds what the user is typing.
    const [searchTerm, setSearchTerm] = useState(filters.search || '');

    // This effect syncs the server's filter value back to the input
    // if it changes (e.g., user clears filters).
    useEffect(() => {
        setSearchTerm(filters.search || '');
    }, [filters.search]);

    // This effect is the debouncer. It only runs when the user types.
    useEffect(() => {
        // This check is the FIX.
        // It prevents the hook from firing if the state already matches the server prop.
        // This stops the redirect-to-page-1 loop.
        if (searchTerm === (filters.search || '')) {
            return;
        }

        const debouncer = setTimeout(() => {
            router.get(
                window.location.pathname,
                {
                    search: searchTerm,
                    sort: filters.sort,
                    direction: filters.direction,
                    // We intentionally OMIT 'page' to reset to page 1,
                    // which is the correct behavior *for a new search*.
                },
                {
                    preserveState: true,
                    replace: true,
                },
            );
        }, 300); // 300ms debounce

        return () => clearTimeout(debouncer);
    }, [searchTerm, filters.sort, filters.direction]); // This runs only when the user types or sort changes.

    return { searchTerm, setSearchTerm };
}
