import { Link, usePage } from '@inertiajs/react'
import { Button } from '@/components/ui/button'
import { cn, isSameUrl } from '@/lib/utils'

// route() helper comes from Ziggy and is available globally in most setups.
// Declare it so TypeScript doesn't complain if no types are present.

const NAV_LINKS: { name: string; href: string }[] = [
    { name: 'Dashboard', href: '/' },
    { name: 'Customers', href: '/customers' },
    { name: 'Products', href: '/products' },
    { name: 'Sales', href: '/sales' },
    { name: 'Settings', href: '/settings' },
]

export default function Sidebar() {
    const { url: currentUrl } = usePage()

    return (
        <nav className="flex w-full flex-col gap-2 p-4">
            {NAV_LINKS.map((item) => {
                const href = item.href
                const active = isSameUrl(href, currentUrl)

                return (
                    <Button
                        key={item.href}
                        variant="ghost"
                        asChild
                        className={cn(
                            'justify-start w-full text-sm',
                            active && 'bg-accent text-accent-foreground',
                        )}
                    >
                        <Link href={href} prefetch>
                            {item.name}
                        </Link>
                    </Button>
                )
            })}
        </nav>
    )
}
