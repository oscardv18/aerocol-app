import AppPagination from '@/Components/AppPagination';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { DataTableViewOptions } from '@/components/ui/data-table-view-options';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FormControl, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch';
import { useTranslation } from '@/hooks/useTranslation';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { Checkbox } from '@/components/ui/checkbox';
export default function Index({
    customers,
    filters,
}: PropsWithChildren<{
    customers: any;
    filters?: { search?: string; sort?: string; direction?: string };
}>) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<any | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
    const { searchTerm, setSearchTerm } = useDebouncedSearch(filters || {});
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('Customers'),
            href: '/customers',
        },
    ];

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
            accessorKey: 'customer_name',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Name')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => <span>{row.original.customer_name}</span>,
        },
        {
            accessorKey: 'tax_id',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Tax ID')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => <span>{row.original.tax_id}</span>,
        },
        {
            accessorKey: 'email',
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Email')}
                    filters={filters as any}
                />
            ),
            cell: ({ row }) => <span>{row.original.email}</span>,
        },
        {
            accessorKey: 'phone',
            header: () => <span>{t('Phone')}</span>,
            cell: ({ row }) => <span>{row.original.phone}</span>,
        },
        {
            id: 'actions',
            header: () => <span>{t('Actions')}</span>,
            cell: ({ row }) => {
                const c = row.original;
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
                            <DropdownMenuItem
                                onClick={() => {
                                    setEditing(c);
                                    setOpen(true);
                                }}
                            >
                                {t('Edit')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => setDeleteTarget(c)}
                                className="text-destructive"
                            >
                                {t('Delete')}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Customers')} />

            <div className="p-4">
                <Card>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={customers.data ?? []}
                            toolbarLeft={() => (
                                <Input
                                    name="search"
                                    placeholder={t('Search customers...')}
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                />
                            )}
                            toolbarRight={(table) => (
                                <div className="flex items-center gap-2">
                                    <DataTableViewOptions table={table} />
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            setEditing(null);
                                            setOpen(true);
                                        }}
                                    >
                                        {t('New customer')}
                                    </Button>
                                </div>
                            )}
                        />

                        <div className="mt-4">
                            <AppPagination links={customers.links} />
                        </div>

                        {/* Dialog for Create / Edit Customer */}
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {editing
                                            ? t('Edit customer')
                                            : t('New customer')}
                                    </DialogTitle>
                                </DialogHeader>

                                <CustomerDialogForm
                                    open={open}
                                    editing={editing}
                                    onClose={() => {
                                        setOpen(false);
                                        setEditing(null);
                                    }}
                                />

                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="ghost" type="button">
                                            {t('Close')}
                                        </Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        {/* Alert Dialog for Delete Confirmation */}
                        <AlertDialog
                            open={!!deleteTarget}
                            onOpenChange={(v) => {
                                if (!v) setDeleteTarget(null);
                            }}
                        >
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        {t('Delete customer')}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {t('Are you sure you want to delete "')}
                                        {deleteTarget?.customer_name}
                                        {t('"? This action cannot be undone.')}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        {t('Cancel')}
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            if (deleteTarget) {
                                                router.delete(
                                                    `/customers/${deleteTarget.id}`,
                                                    { preserveScroll: true },
                                                );
                                                setDeleteTarget(null);
                                            }
                                        }}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        {t('Delete')}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

/**
 * Dialog-scoped form that handles both create (POST /customers) and update (PUT /customers/:id)
 * The useForm hook intentionally lives inside this dialog form component.
 */
function CustomerDialogForm({
    open,
    editing,
    onClose,
}: {
    open: boolean;
    editing: any | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { data, setData, post, put, processing, errors, reset } = useForm<{
        customer_name: string;
        tax_id: string;
        email: string;
        phone: string;
        address: string;
        notes: string;
    }>({
        customer_name: '',
        tax_id: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
    });

    useEffect(() => {
        if (!open) return;
        if (editing) {
            setData({
                customer_name: editing.customer_name ?? '',
                tax_id: editing.tax_id ?? '',
                email: editing.email ?? '',
                phone: editing.phone ?? '',
                address: editing.address ?? '',
                notes: editing.notes ?? '',
            });
        } else {
            setData({
                customer_name: '',
                tax_id: '',
                email: '',
                phone: '',
                address: '',
                notes: '',
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, editing]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (editing?.id) {
            put(`/customers/${editing.id}`, {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        } else {
            post('/customers', {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <FormItem>
                <Label>{t('Customer name')}</Label>
                <FormControl>
                    <Input
                        name="customer_name"
                        value={data.customer_name}
                        onChange={(e) =>
                            setData('customer_name', e.target.value)
                        }
                        aria-invalid={!!errors.customer_name}
                    />
                </FormControl>
                {errors.customer_name && (
                    <div className="text-sm text-destructive">
                        {errors.customer_name}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>{t('Tax ID')}</Label>
                <FormControl>
                    <Input
                        name="tax_id"
                        value={data.tax_id}
                        onChange={(e) => setData('tax_id', e.target.value)}
                        aria-invalid={!!errors.tax_id}
                    />
                </FormControl>
                {errors.tax_id && (
                    <div className="text-sm text-destructive">
                        {errors.tax_id}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>{t('Email')}</Label>
                <FormControl>
                    <Input
                        name="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        aria-invalid={!!errors.email}
                    />
                </FormControl>
                {errors.email && (
                    <div className="text-sm text-destructive">
                        {errors.email}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>{t('Phone')}</Label>
                <FormControl>
                    <Input
                        name="phone"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        aria-invalid={!!errors.phone}
                    />
                </FormControl>
                {errors.phone && (
                    <div className="text-sm text-destructive">
                        {errors.phone}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>{t('Address')}</Label>
                <FormControl>
                    <Textarea
                        name="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        aria-invalid={!!errors.address}
                    />
                </FormControl>
                {errors.address && (
                    <div className="text-sm text-destructive">
                        {errors.address}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>{t('Notes')}</Label>
                <FormControl>
                    <Textarea
                        name="notes"
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        aria-invalid={!!errors.notes}
                    />
                </FormControl>
                {errors.notes && (
                    <div className="text-sm text-destructive">
                        {errors.notes}
                    </div>
                )}
            </FormItem>

            <div className="flex items-center justify-end gap-2">
                <Button type="submit" disabled={processing}>
                    {editing ? t('Save changes') : t('Create')}
                </Button>
            </div>
        </form>
    );
}
