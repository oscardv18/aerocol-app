import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';
import { type PropsWithChildren, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { Toaster, toast } from 'sonner';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const { props } = usePage<any>();

    useEffect(() => {
        const msg = (props as any)?.flash?.message;
        const err = (props as any)?.flash?.error;
        if (msg) toast.success(String(msg));
        if (err) toast.error(String(err));
        // Only respond to changes in flash messages
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [(props as any)?.flash?.message, (props as any)?.flash?.error]);

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            <Toaster position="top-right" richColors />
        </AppShell>
    );
}
