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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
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
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FormControl, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

import { CategoryCombobox } from '@/components/CategoryCombobox';
import { type BreadcrumbItem, type PageProps } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: '/products',
    },
];

export default function Index({
    products,
    filters,
    categories,
}: {
    products: any;
    filters: { search?: string; sort?: string; direction?: string };
    categories?: any[];
}) {
    const { exchange_rate } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<any | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
    const { searchTerm, setSearchTerm } = useDebouncedSearch(filters);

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
                    onCheckedChange={(value) =>
                        table.toggleAllPageRowsSelected(!!value)
                    }
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'name',
            header: 'Name',
        },
        {
            accessorKey: 'sku',
            header: 'SKU',
        },
        {
            accessorKey: 'category.name', // Make sure 'category' is eager loaded in the Controller
            header: 'Category',
        },
        {
            accessorKey: 'unit_price',
            header: () => <div className="text-right">Price</div>,
            cell: ({ row }) => {
                const amount = parseFloat(row.getValue('unit_price'));
                return (
                    <div className="text-right font-medium">
                        {formatCurrency(amount)}
                    </div>
                );
            },
        },
        {
            id: 'price_ves',
            header: () => <div className="text-right">Price (VEF)</div>,
            cell: ({ row }) => {
                const amount = parseFloat(row.getValue('unit_price'));
                const vesAmount = amount * (exchange_rate || 0);
                return (
                    <div className="text-right font-medium">
                        {formatCurrency(vesAmount, 'VES')}
                    </div>
                );
            },
        },
        {
            accessorKey: 'stock',
            header: () => <div className="text-right">Stock</div>,
            cell: ({ row }) => {
                const stock = parseInt(row.getValue('stock'));
                let variant:
                    | 'default'
                    | 'secondary'
                    | 'destructive'
                    | 'outline' = 'outline';
                let text = stock.toString();
                if (stock === 0) {
                    variant = 'destructive';
                    text = 'Out of Stock';
                } else if (stock < 10) {
                    variant = 'secondary';
                    text = `Low (${stock})`;
                }
                return (
                    <div className="text-right">
                        <Badge variant={variant}>{text}</Badge>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            cell: ({ row }) => {
                const product = row.original;
                return (
                    <div className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>

                                {/* --- FIX IS HERE --- */}
                                <DropdownMenuItem
                                    onClick={() => {
                                        setEditing(product); // Set the product to edit
                                        setOpen(true); // Open the Edit/Create Dialog
                                    }}
                                >
                                    Edit
                                </DropdownMenuItem>
                                {/* --- FIX IS HERE --- */}
                                <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() => {
                                        setDeleteTarget(product); // Set the product to delete
                                    }}
                                >
                                    Delete
                                </DropdownMenuItem>
                                {/* --- END OF FIX --- */}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="p-4">
                <Card>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={products.data ?? []}
                            toolbarLeft={() => (
                                <Input
                                    name="search"
                                    placeholder="Search products..."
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
                                        New product
                                    </Button>
                                </div>
                            )}
                        />

                        <div className="mt-4">
                            <AppPagination links={products.links} />
                        </div>

                        {/* Dialog for Create / Edit Product */}
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>
                                        {editing
                                            ? 'Edit product'
                                            : 'New product'}
                                    </DialogTitle>
                                </DialogHeader>

                                <ProductDialogForm
                                    open={open}
                                    editing={editing}
                                    categories={categories}
                                    onClose={() => {
                                        setOpen(false);
                                        setEditing(null);
                                    }}
                                />

                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="ghost" type="button">
                                            Close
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
                                        Delete product
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to delete "
                                        {deleteTarget?.name}"? This action
                                        cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            if (deleteTarget) {
                                                router.delete(
                                                    `/products/${deleteTarget.id}`,
                                                    { preserveScroll: true },
                                                );
                                                setDeleteTarget(null);
                                            }
                                        }}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        Delete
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
 * Dialog-scoped form that handles both create (POST /products) and update (PUT /products/:id)
 * The useForm hook intentionally lives inside this dialog form component.
 */
interface ProductDialogFormProps {
    open: boolean;
    editing: any | null;
    categories?: any[];
    onClose: () => void;
}

function ProductDialogForm({
    open,
    editing,
    categories,
    onClose,
}: ProductDialogFormProps) {
    const { data, setData, post, put, processing, errors, reset } = useForm<{
        category_id: number | null;
        sku: string;
        name: string;
        unit_price: number;
        type: string;
        stock: number;
        description?: string;
    }>({
        category_id: null,
        sku: '',
        name: '',
        unit_price: 0,
        type: 'physical',
        stock: 0,
        description: '',
    });

    useEffect(() => {
        if (!open) return;
        if (editing) {
            setData({
                category_id: editing.category_id ?? null,
                sku: editing.sku ?? '',
                name: editing.name ?? '',
                unit_price: Number(editing.unit_price ?? 0),
                type: editing.type ?? 'physical',
                stock: Number(editing.stock ?? 0),
                description: editing.description ?? '',
            });
        } else {
            setData({
                category_id: null,
                sku: '',
                name: '',
                unit_price: 0,
                type: 'physical',
                stock: 0,
                description: '',
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, editing]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (editing?.id) {
            put(`/products/${editing.id}`, {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        } else {
            post('/products', {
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
                <Label>Category</Label>
                <FormControl>
                    <CategoryCombobox
                        categories={categories || []}
                        value={data.category_id}
                        onChange={(value: number) =>
                            setData('category_id', value)
                        }
                    />
                </FormControl>
                {errors.category_id && (
                    <div className="text-sm text-destructive">
                        {errors.category_id}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>Type</Label>
                <FormControl>
                    <Select
                        value={data.type}
                        onValueChange={(v) => setData('type', v)}
                    >
                        <SelectTrigger aria-invalid={!!errors.type}>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="physical">Physical</SelectItem>
                            <SelectItem value="digital">Digital</SelectItem>
                            <SelectItem value="service">Service</SelectItem>
                        </SelectContent>
                    </Select>
                </FormControl>
                {errors.type && (
                    <div className="text-sm text-destructive">
                        {errors.type}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>Name</Label>
                <FormControl>
                    <Input
                        name="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        aria-invalid={!!errors.name}
                    />
                </FormControl>
                {errors.name && (
                    <div className="text-sm text-destructive">
                        {errors.name}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>SKU</Label>
                <FormControl>
                    <Input
                        name="sku"
                        value={data.sku}
                        onChange={(e) => setData('sku', e.target.value)}
                        aria-invalid={!!errors.sku}
                    />
                </FormControl>
                {errors.sku && (
                    <div className="text-sm text-destructive">{errors.sku}</div>
                )}
            </FormItem>

            <FormItem>
                <Label>Unit price</Label>
                <FormControl>
                    <Input
                        name="unit_price"
                        type="number"
                        step="0.01"
                        value={data.unit_price}
                        onChange={(e) =>
                            setData('unit_price', Number(e.target.value))
                        }
                        aria-invalid={!!errors.unit_price}
                    />
                </FormControl>
                {errors.unit_price && (
                    <div className="text-sm text-destructive">
                        {errors.unit_price}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>Stock</Label>
                <FormControl>
                    <Input
                        name="stock"
                        type="number"
                        value={data.stock}
                        onChange={(e) =>
                            setData('stock', Number(e.target.value))
                        }
                        aria-invalid={!!errors.stock}
                    />
                </FormControl>
                {errors.stock && (
                    <div className="text-sm text-destructive">
                        {errors.stock}
                    </div>
                )}
            </FormItem>

            <FormItem>
                <Label>Description</Label>
                <FormControl>
                    <Textarea
                        name="description"
                        value={data.description ?? ''}
                        onChange={(e) => setData('description', e.target.value)}
                        aria-invalid={!!errors.description}
                    />
                </FormControl>
                {errors.description && (
                    <div className="text-sm text-destructive">
                        {errors.description}
                    </div>
                )}
            </FormItem>

            <div className="flex items-center justify-end gap-2 md:col-span-2">
                <Button type="submit" disabled={processing}>
                    {editing ? 'Save changes' : 'Create'}
                </Button>
            </div>
        </form>
    );
}
