import { CustomerCombobox } from '@/components/CustomerCombobox';
import { ProductCombobox } from '@/components/ProductCombobox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import React, { useState } from 'react';
type SaleItemInput = { product_id: number; quantity: number };
type StatusType = 'pending' | 'confirmed' | 'paid' | 'cancelled';

export default function Edit({
    sale,
    customers,
    products,
}: {
    sale: any;
    customers: any[];
    products: any[];
}) {
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('Sales'),
            href: '/sales',
        },
    ];
    const initialItems: SaleItemInput[] = Array.isArray(sale.items)
        ? sale.items.map((it: any) => ({
              product_id: it.product_id,
              quantity: Number(it.quantity || 0),
          }))
        : [];

    const { data, setData, put, processing, errors } = useForm<{
        customer_id: number | null;
        status: StatusType;
        items: SaleItemInput[];
    }>({
        customer_id: sale.customer_id ?? null,
        status: (sale.status as StatusType) ?? 'pending',
        items: initialItems,
    });

    const [selectedProductId, setSelectedProductId] = useState<number | null>(
        null,
    );
    const [qty, setQty] = useState<number>(1);

    function addItem() {
        if (!selectedProductId) return;
        const selectedProduct = products.find(
            (p) => p.id === selectedProductId,
        );
        if (!selectedProduct) return;
        const next = [
            ...(data.items || []),
            { product_id: selectedProduct.id, quantity: qty },
        ];
        setData('items', next);
        setSelectedProductId(null);
        setQty(1);
    }

    function removeItem(idx: number) {
        setData(
            'items',
            (data.items || []).filter((_, i) => i !== idx),
        );
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/sales/${sale.id}`);
    }

    const subtotal = (data.items || []).reduce((sum, it) => {
        const prod = products.find((p: any) => p.id === it.product_id);
        const unit = Number(prod?.unit_price || 0);
        return sum + unit * Number(it.quantity || 0);
    }, 0);
    const taxRate = 0; // keep consistent with backend (0 taxes); adjust if needed
    const taxes = Math.round(subtotal * taxRate * 100) / 100;
    const total = Math.round((subtotal + taxes) * 100) / 100;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Sale #${sale.id}`} />

            <div className="max-w-5xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Edit sale</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form onSubmit={submit} className="space-y-6">
                            {/* Customer */}
                            <FormItem>
                                <Label>{t('Customer')}</Label>
                                <FormControl>
                                    <CustomerCombobox
                                        customers={customers}
                                        value={data.customer_id}
                                        onChange={(value: number) =>
                                            setData('customer_id', value)
                                        }
                                    />
                                </FormControl>
                                {errors.customer_id && (
                                    <div className="text-sm text-destructive">
                                        {errors.customer_id}
                                    </div>
                                )}
                            </FormItem>

                            {/* Status */}
                            <FormItem>
                                <Label>Status</Label>
                                <FormControl>
                                    <Select
                                        value={data.status}
                                        onValueChange={(v) =>
                                            setData('status', v as StatusType)
                                        }
                                    >
                                        <SelectTrigger
                                            aria-invalid={!!errors.status}
                                        >
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="confirmed">
                                                Confirmed
                                            </SelectItem>
                                            <SelectItem value="paid">
                                                Paid
                                            </SelectItem>
                                            <SelectItem value="cancelled">
                                                Voided
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormControl>
                                {errors.status && (
                                    <div className="text-sm text-destructive">
                                        {errors.status}
                                    </div>
                                )}
                            </FormItem>

                            {/* Add Items */}
                            <FormItem>
                                <Label>Add item</Label>
                                <FormControl>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="col-span-2">
                                            <ProductCombobox
                                                products={products}
                                                value={selectedProductId}
                                                onChange={setSelectedProductId}
                                            />
                                        </div>
                                        <div>
                                            <Input
                                                type="number"
                                                min={1}
                                                value={qty}
                                                onChange={(e: any) =>
                                                    setQty(
                                                        Number(e.target.value),
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-2">
                                        <Button
                                            type="button"
                                            onClick={addItem}
                                            disabled={!selectedProductId}
                                        >
                                            Add item
                                        </Button>
                                    </div>
                                </FormControl>
                            </FormItem>

                            {/* Items Table */}
                            <div>
                                <h3 className="mb-2 text-lg font-medium">
                                    Items
                                </h3>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Product</TableHead>
                                            <TableHead className="text-right">
                                                Unit price
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Quantity
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Line total
                                            </TableHead>
                                            <TableHead> </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(data.items || []).map((it, idx) => {
                                            const prod = products.find(
                                                (p: any) =>
                                                    p.id === it.product_id,
                                            );
                                            const unit_price = Number(
                                                prod?.unit_price || 0,
                                            );
                                            return (
                                                <TableRow key={idx}>
                                                    <TableCell>
                                                        {prod?.name ?? '-'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        ${unit_price.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {it.quantity}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        $
                                                        {(
                                                            unit_price *
                                                            it.quantity
                                                        ).toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            type="button"
                                                            onClick={() =>
                                                                removeItem(idx)
                                                            }
                                                        >
                                                            Remove
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>

                                {/* Summary */}
                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <Card>
                                        <CardHeader className="py-3">
                                            <CardTitle className="text-sm">
                                                Subtotal
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="py-3">
                                            <div className="text-lg font-semibold">
                                                ${subtotal.toFixed(2)}
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="py-3">
                                            <CardTitle className="text-sm">
                                                Taxes
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="py-3">
                                            <div className="text-lg font-semibold">
                                                ${taxes.toFixed(2)}
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="py-3">
                                            <CardTitle className="text-sm">
                                                Total
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="py-3">
                                            <div className="text-lg font-semibold">
                                                ${total.toFixed(2)}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2">
                                <Button type="submit" disabled={processing}>
                                    Save changes
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
