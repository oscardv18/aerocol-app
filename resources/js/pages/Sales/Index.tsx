import AppPagination from '@/Components/AppPagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { DataTableViewOptions } from '@/components/ui/data-table-view-options';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch';
import { useTranslation } from '@/hooks/useTranslation';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
export default function Index({
    sales,
    filters,
}: {
    sales: any;
    filters?: { search?: string; sort?: string; direction?: string };
}) {
    const { exchange_rate } = usePage<PageProps>().props;
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('Sales'),
            href: '/sales',
        },
    ];
    const { searchTerm, setSearchTerm } = useDebouncedSearch(filters || {});
    const formatCurrency = (value: number | string, currency = 'USD') => {
        if (typeof value !== 'number') {
            value = parseFloat(value) || 0;
        }
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(value);
    };
    const columns: ColumnDef<any>[] = [
        {
            id: 'select',
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(v) =>
                        table.toggleAllPageRowsSelected(!!v)
                    }
                    aria-label={t('Select all')}
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(v) => row.toggleSelected(!!v)}
                    aria-label={t('Select row')}
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'id',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title="#"
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => <span>{row.original.id}</span>,
        },
        {
            accessorKey: 'customer_id',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Customer')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => (
                <span>{row.original.customer?.customer_name ?? '-'}</span>
            ),
        },
        {
            accessorKey: 'user_id',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('User')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => <span>{row.original.user?.name ?? '-'}</span>,
        },
        {
            accessorKey: 'total',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Total')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => (
                <span>{formatCurrency(row.original.total)}</span>
            ),
        },
        {
            id: 'total_ves',
            header: () => <div className="text-right">Total (VEF)</div>,
            cell: ({ row }) => {
                const amount = parseFloat(row.getValue('total'));
                const vesAmount = amount * (exchange_rate || 0);
                return (
                    <div className="text-right font-medium">
                        {formatCurrency(vesAmount, 'VES')}
                    </div>
                );
            },
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.original.status as string;
                const dueDate = new Date(row.original.due_date);
                const today = new Date();
                // 1. Check for Overdue first
                if (status === 'confirmed' && dueDate < today) {
                    return <Badge variant="destructive">Overdue</Badge>;
                }
                // 2. Standard status logic
                let variant:
                    | 'default'
                    | 'secondary'
                    | 'destructive'
                    | 'outline' = 'outline';
                if (status === 'paid') {
                    variant = 'secondary'; // Green-ish
                } else if (status === 'confirmed') {
                    variant = 'default'; // Default (e.g., Blue/Gray)
                } else if (status === 'quote') {
                    variant = 'outline'; // Gray
                } else if (status === 'voided') {
                    variant = 'destructive';
                }
                return (
                    <Badge variant={variant} className="capitalize">
                        {status}
                    </Badge>
                );
            },
        },
        {
            id: 'actions',
            header: () => <span>{t('Actions')}</span>,
            cell: ({ row }) => {
                const s = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 p-0"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">
                                    {t('Open menu')}
                                </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>
                                {t('Actions')}
                            </DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <Link href={`/sales/${s.id}`}>{t('View')}</Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={`/sales/${s.id}/edit`}>
                                    {t('Edit')}
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Sales')} />

            <div className="p-4">
                <Card>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={sales.data ?? []}
                            toolbarLeft={() => (
                                <Input
                                    name="search"
                                    placeholder={t('Search sales...')}
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                />
                            )}
                            toolbarRight={(table) => (
                                <div className="flex items-center gap-2">
                                    <DataTableViewOptions table={table} />
                                    <Button asChild>
                                        <Link href={'/sales/create'}>
                                            {t('New Sale')}
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        />

                        <div className="mt-4">
                            <AppPagination links={sales.links} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
