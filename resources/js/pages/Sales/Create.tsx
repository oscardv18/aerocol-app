import { CustomerCombobox } from '@/components/CustomerCombobox';
import { ProductCombobox } from '@/components/ProductCombobox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/useTranslation';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

const breadcrumbs = [
    {
        title: 'Sales',
        href: '/sales',
    },
    {
        title: 'Create',
        href: '',
    },
];

export default function Create({
    customers,
    products,
}: {
    customers: any[];
    products: any[];
}) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm<{
        customer_id: number | null;
        due_date: Date | undefined;
        items: { product_id: number; quantity: number }[];
    }>({
        customer_id: null,
        due_date: undefined,
        items: [],
    });

    // This state is only for the "Add Item" form, not the main form
    const [selectedProductId, setSelectedProductId] = useState<number | null>(
        null,
    );
    const [qty, setQty] = useState<number>(1);

    // Find the full product object from the 'products' prop
    const findProduct = (id: number) => products.find((p) => p.id === id);

    function addItem() {
        if (!selectedProductId || qty <= 0) return;

        const product = findProduct(selectedProductId);
        if (!product) return;
        // Add the new item to the `useForm` state
        setData('items', [
            ...data.items,
            {
                product_id: product.id,
                quantity: qty,
            },
        ]);
        // Reset the "Add Item" form
        setSelectedProductId(null);
        setQty(1);
    }

    function removeItem(index: number) {
        setData(
            'items',
            data.items.filter((_, i) => i !== index),
        );
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/sales');
    }

    // Calculate totals
    const subtotal = data.items.reduce((acc, item) => {
        const product = findProduct(item.product_id);
        const unitPrice = parseFloat(product?.unit_price || '0');
        return acc + unitPrice * item.quantity;
    }, 0);
    const taxes = subtotal * 0.16; // 16% Tax
    const total = subtotal + taxes;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Create Sale')} />

            <div className="max-w-4xl p-4">
                <form onSubmit={submit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Create sale')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Customer and Due Date Section */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <FormItem>
                                    <Label>{t('Customer')}</Label>
                                    <FormControl>
                                        <CustomerCombobox
                                            customers={customers}
                                            value={data.customer_id}
                                            onChange={(id) =>
                                                setData('customer_id', id)
                                            }
                                        />
                                    </FormControl>
                                    {errors.customer_id && (
                                        <div className="text-sm text-destructive">
                                            {errors.customer_id}
                                        </div>
                                    )}
                                </FormItem>
                                <FormItem>
                                    <Label>Due Date</Label>
                                    <FormControl>
                                        <Input
                                            type="date"
                                            value={
                                                data.due_date
                                                    ? data.due_date
                                                          .toISOString()
                                                          .split('T')[0]
                                                    : ''
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'due_date',
                                                    e.target.value
                                                        ? new Date(
                                                              e.target.value,
                                                          )
                                                        : undefined,
                                                )
                                            }
                                        />
                                    </FormControl>
                                    {errors.due_date && (
                                        <div className="text-sm text-destructive">
                                            {errors.due_date}
                                        </div>
                                    )}
                                </FormItem>
                            </div>
                            {/* Add Item Section */}
                            <Card className="bg-neutral-900">
                                <CardContent className="space-y-4 pt-6">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
                                        <FormItem className="md:col-span-3">
                                            <Label>{t('Product')}</Label>
                                            <FormControl>
                                                <ProductCombobox
                                                    products={products}
                                                    value={selectedProductId}
                                                    onChange={
                                                        setSelectedProductId
                                                    }
                                                />
                                            </FormControl>
                                        </FormItem>
                                        <FormItem className="md:col-span-2">
                                            <Label>{t('Quantity')}</Label>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={qty}
                                                    onChange={(e) =>
                                                        setQty(
                                                            parseInt(
                                                                e.target.value,
                                                            ) || 1,
                                                        )
                                                    }
                                                />
                                            </FormControl>
                                        </FormItem>
                                        <FormItem className="md:col-span-1">
                                            <Label>&nbsp;</Label>
                                            <Button
                                                type="button"
                                                onClick={addItem}
                                                className="w-full"
                                            >
                                                {t('Add item')}
                                            </Button>
                                        </FormItem>
                                    </div>
                                </CardContent>
                            </Card>
                            {/* Items Table */}
                            <div>
                                <h3 className="mb-2 text-lg font-medium">
                                    {t('Items')}
                                </h3>
                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>
                                                    {t('Product')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Unit price')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Quantity')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Line total')}
                                                </TableHead>
                                                <TableHead></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {data.items.length === 0 && (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={5}
                                                        className="text-center"
                                                    >
                                                        {t(
                                                            'No items added yet.',
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                            {data.items.map((it, idx) => {
                                                const product = findProduct(
                                                    it.product_id,
                                                );
                                                return (
                                                    <TableRow key={idx}>
                                                        <TableCell>
                                                            {product?.name ??
                                                                '-'}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            $
                                                            {parseFloat(
                                                                product?.unit_price ||
                                                                    '0',
                                                            ).toFixed(2)}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {it.quantity}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            $
                                                            {(
                                                                parseFloat(
                                                                    product?.unit_price ||
                                                                        '0',
                                                                ) * it.quantity
                                                            ).toFixed(2)}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                type="button"
                                                                onClick={() =>
                                                                    removeItem(
                                                                        idx,
                                                                    )
                                                                }
                                                            >
                                                                {t('Remove')}
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                            {/* Summary */}
                            <div className="flex justify-end">
                                <div className="w-full max-w-xs space-y-2">
                                    <div className="flex justify-between">
                                        <span>{t('Subtotal')}:</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>{t('Taxes')} (16%):</span>
                                        <span>${taxes.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>{t('Total')}:</span>
                                        <span>${total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center justify-end gap-2">
                                <Button type="submit" disabled={processing}>
                                    {t('Save')}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
