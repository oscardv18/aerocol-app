import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useTranslation } from '@/hooks/useTranslation';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Package,
    Settings,
    ShoppingCart,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

type NavItemDef = { title: string; href: string; icon: any; exact?: boolean };

const route = (name: string): string => {
    switch (name) {
        case 'dashboard':
            return '/dashboard';
        case 'customers.index':
            return '/customers';
        case 'products.index':
            return '/products';
        case 'sales.index':
            return '/sales';
        case 'settings.index':
            return '/settings';
        default:
            return '/';
    }
};

export function AppSidebar() {
    const { url, auth } = usePage().props as any;
    const { t } = useTranslation();

    const mainNavItems: NavItemDef[] = [
        {
            title: t('Dashboard'),
            href: route('dashboard'),
            icon: LayoutGrid,
            exact: true,
        },
        { title: t('Customers'), href: route('customers.index'), icon: Users },
        { title: t('Products'), href: route('products.index'), icon: Package },
        { title: t('Sales'), href: route('sales.index'), icon: ShoppingCart },
        { title: t('Settings'), href: route('settings.index'), icon: Settings },
    ];

    const visibleNavItems = mainNavItems.filter((item) => {
        if (item.title === 'Settings') {
            return auth.user.role === 'admin';
        }
        return true;
    });

    // const footerNavItems = [
    //     {
    //         title: t('Repository'),
    //         href: 'https://github.com/laravel/react-starter-kit',
    //         icon: Folder,
    //     },
    //     {
    //         title: t('Documentation'),
    //         href: 'https://laravel.com/docs/starter-kits#react',
    //         icon: BookOpen,
    //     },
    // ];

    const currentPath = typeof url === 'string' ? url.split('?')[0] : '/';
    const isActive = (href: string, exact?: boolean) =>
        exact ? currentPath === href : currentPath.startsWith(href);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarMenu>
                    {visibleNavItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href, item.exact);
                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={active}>
                                    <Link href={item.href} prefetch>
                                        <Icon className="h-4 w-4" />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
