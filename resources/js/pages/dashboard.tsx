import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { type BreadcrumbItem, type PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Archive, DollarSign, Trophy } from 'lucide-react';
// Define types for our new props
interface KpiProps {
    total_sales: number;
    accounts_receivable: number;
    aov: number;
    top_salesperson_name: string;
}

interface SaleProps {
    id: number;
    customer: { customer_name: string };
    total: number;
    status: string;
    due_date: string;
}

interface CustomerProps {
    customer: { customer_name: string };
    total_spent: number;
}

export default function Dashboard({
    kpis,
    overdue_invoices,
    top_customers,
    recent_sales,
}: {
    kpis: KpiProps;
    overdue_invoices: SaleProps[];
    top_customers: CustomerProps[];
    recent_sales: SaleProps[];
}) {
    const { exchange_rate } = usePage<PageProps>().props;
    const { t } = useTranslation();
    const breadcrumbs: BreadcrumbItem[] = [
        { title: t('Dashboard'), href: 'dashboard' },
    ];
    const formatCurrency = (value: number | string, currency = 'USD') => {
        if (typeof value !== 'number') {
            value = parseFloat(value) || 0;
        }
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(value);
    };

    const daysOverdue = (dateString: string) => {
        const today = new Date();
        const dueDate = new Date(dateString);
        const diff = today.getTime() - dueDate.getTime();
        return Math.max(0, Math.floor(diff / (1000 * 3600 * 24)));
    };
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('Dashboard')} />
            <div className="space-y-8 p-4">
                {/* Top Row: KPIs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="bg-gradient-to-br from-neutral-900 to-blue-950 transition-shadow hover:shadow-lg hover:shadow-blue-500/30">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('Total Sales')}
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-semibold">
                                {formatCurrency(kpis.total_sales)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {formatCurrency(
                                    kpis.total_sales * (exchange_rate || 0),
                                    'VES',
                                )}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-neutral-900 to-red-950 transition-shadow hover:shadow-lg hover:shadow-red-500/30">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('Accounts Receivable')}
                            </CardTitle>
                            <Archive className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-semibold">
                                {formatCurrency(kpis.accounts_receivable)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {formatCurrency(
                                    kpis.accounts_receivable *
                                        (exchange_rate || 0),
                                    'VES',
                                )}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-neutral-900 to-green-950 transition-shadow hover:shadow-lg hover:shadow-green-500/30">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('Average Sale (AOV)')}
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-semibold">
                                {formatCurrency(kpis.aov)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {formatCurrency(
                                    kpis.aov * (exchange_rate || 0),
                                    'VES',
                                )}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-neutral-900 to-violet-950 transition-shadow hover:shadow-lg hover:shadow-violet-500/30">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {t('Top Salesperson')}
                            </CardTitle>
                            <Trophy className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-semibold">
                                {kpis.top_salesperson_name}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                {/* Second Row: Actionable Tables */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle>
                                {t('Overdue Invoices (To-Do)')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>{t('Customer')}</TableHead>
                                        <TableHead>{t('Amount')}</TableHead>
                                        <TableHead>
                                            {t('Days Overdue')}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {overdue_invoices.map((sale: SaleProps) => (
                                        <TableRow
                                            key={sale.id}
                                            className="text-destructive"
                                        >
                                            <TableCell>
                                                {sale.customer?.customer_name}
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(sale.total)}
                                            </TableCell>
                                            <TableCell>
                                                {daysOverdue(sale.due_date)}{' '}
                                                {t('days')}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle>{t('Top 5 Customers')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>{t('Customer')}</TableHead>
                                        <TableHead>
                                            {t('Total Spent')}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {top_customers.map(
                                        (c: CustomerProps, idx: number) => (
                                            <TableRow key={idx}>
                                                <TableCell>
                                                    {c.customer?.customer_name}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(
                                                        c.total_spent,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ),
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
                {/* Third Row: Recent Sales Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>{t('Recent Sales')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('Customer')}</TableHead>
                                    <TableHead>{t('Total')}</TableHead>
                                    <TableHead>{t('Status')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recent_sales.map((sale: SaleProps) => (
                                    <TableRow key={sale.id}>
                                        <TableCell>
                                            {sale.customer?.customer_name ||
                                                'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            {formatCurrency(sale.total)}
                                        </TableCell>
                                        <TableCell>{sale.status}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
