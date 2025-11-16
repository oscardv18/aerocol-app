import { usePage } from '@inertiajs/react';

// Helper function to get nested keys (e.g., 'navigation.dashboard')
// We are not using nested keys right now, but this is good practice.
const get = (
    obj: Record<string, any>,
    path: string,
    defaultValue: string = '',
) => {
    const keys = path.split('.');
    let result: any = obj;
    for (const key of keys) {
        result = result?.[key];
        if (result === undefined) {
            return defaultValue;
        }
    }
    return (typeof result === 'string' ? result : defaultValue) || defaultValue;
};

export function useTranslation() {
    const { props } = usePage();
    const translations = (props.translations || {}) as object;

    const t = (key: string) => {
        return get(translations, key, key); // Return the key itself if not found
    };

    return { t };
}
