import AppSidebarLayout from '@/layouts/app/app-sidebar-layout'
import { Head, Link, useForm } from '@inertiajs/react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { FormItem, FormControl } from '@/components/ui/form'

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sales',
        href: '/sales',
    },
];

export default function Show({ sale }: { sale: any }) {
    const { data, setData, post, processing, errors, reset } = useForm<{
        sale_id: number
        amount: string
        payment_method: 'cash' | 'card' | 'bank_transfer' | 'other'
        reference_number: string
    }>({
        sale_id: sale.id,
        amount: '',
        payment_method: 'cash',
        reference_number: '',
    })

    const paid: number = Array.isArray(sale.payments)
        ? sale.payments.reduce((acc: number, p: any) => acc + Number(p.amount ?? 0), 0)
        : 0

    const remaining: number = Math.max(Number(sale.total ?? 0) - paid, 0)

    function submitPayment(e: React.FormEvent) {
        e.preventDefault()
        post('/payments', {
            preserveScroll: true,
            onSuccess: () => {
                reset('amount', 'reference_number')
            },
        })
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Sale #${sale.id}`} />

            <div className="p-4 max-w-4xl">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-semibold">Sale #{sale.id}</h1>
                    <Button variant="ghost" asChild>
                        <Link href={'/sales'}>Back</Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Sale details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-4">
                            <div><strong>Customer:</strong> {sale.customer?.customer_name}</div>
                            <div><strong>Status:</strong> {sale.status}</div>
                            <div><strong>Subtotal:</strong> ${sale.subtotal}</div>
                            <div><strong>Taxes:</strong> ${sale.taxes}</div>
                            <div><strong>Total:</strong> ${sale.total}</div>
                        </div>

                        <h3 className="text-lg font-medium mb-2">Items</h3>
                        <div className="overflow-auto">
                            <table className="min-w-full divide-y divide-border">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left">Product</th>
                                        <th className="px-4 py-2 text-right">Unit price</th>
                                        <th className="px-4 py-2 text-right">Quantity</th>
                                        <th className="px-4 py-2 text-right">Line total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {sale.items.map((it: any) => (
                                        <tr key={it.id}>
                                            <td className="px-4 py-2">{it.product?.name}</td>
                                            <td className="px-4 py-2 text-right">${it.unit_price}</td>
                                            <td className="px-4 py-2 text-right">{it.quantity}</td>
                                            <td className="px-4 py-2 text-right">${(it.unit_price * it.quantity).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Payments</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="overflow-auto">
                            <table className="min-w-full divide-y divide-border">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-2 text-left">Date</th>
                                        <th className="px-4 py-2 text-left">Method</th>
                                        <th className="px-4 py-2 text-left">Reference</th>
                                        <th className="px-4 py-2 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {sale.payments?.length ? (
                                        sale.payments.map((p: any) => (
                                            <tr key={p.id}>
                                                <td className="px-4 py-2">
                                                    {new Date(p.created_at).toLocaleString()}
                                                </td>
                                                <td className="px-4 py-2 capitalize">
                                                    {String(p.payment_method).replace('_', ' ')}
                                                </td>
                                                <td className="px-4 py-2">{p.reference_number ?? '-'}</td>
                                                <td className="px-4 py-2 text-right">${Number(p.amount ?? 0).toFixed(2)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-4 py-3 text-center text-muted-foreground">
                                                No payments yet
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm">
                                <span className="font-medium">Paid:</span> ${paid.toFixed(2)}
                                <span className="ml-4 font-medium">Remaining:</span> ${remaining.toFixed(2)}
                            </div>
                        </div>

                        <form onSubmit={submitPayment} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end space-y-4 md:space-y-0">
                            <FormItem>
                                <Label>Amount</Label>
                                <FormControl>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        name="amount"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        aria-invalid={!!errors.amount}
                                    />
                                </FormControl>
                                {errors.amount && (
                                    <div className="text-sm text-destructive">{errors.amount}</div>
                                )}
                            </FormItem>

                            <FormItem>
                                <Label>Method</Label>
                                <FormControl>
                                    <Select
                                        value={data.payment_method}
                                        onValueChange={(val) => setData('payment_method', val as any)}
                                    >
                                        <SelectTrigger aria-invalid={!!errors.payment_method}>
                                            <SelectValue placeholder="Select method" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cash">Cash</SelectItem>
                                            <SelectItem value="card">Card</SelectItem>
                                            <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormControl>
                                {errors.payment_method && (
                                    <div className="text-sm text-destructive">{errors.payment_method}</div>
                                )}
                            </FormItem>

                            <FormItem>
                                <Label>Reference</Label>
                                <FormControl>
                                    <Input
                                        name="reference_number"
                                        value={data.reference_number}
                                        onChange={(e) => setData('reference_number', e.target.value)}
                                        aria-invalid={!!errors.reference_number}
                                    />
                                </FormControl>
                                {errors.reference_number && (
                                    <div className="text-sm text-destructive">{errors.reference_number}</div>
                                )}
                            </FormItem>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    Add payment
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
