import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { FormControl, FormItem } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import SettingsLayout from '@/layouts/settings/layout';
import { Head, useForm } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Management',
        href: '/settings/users',
    },
];

export default function Index({ users }: { users: any[] }) {
    const [openEdit, setOpenEdit] = useState(false);
    const [editing, setEditing] = useState<any | null>(null);

    function handleEditClick(user: any) {
        setEditing(user);
        setOpenEdit(true);
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: 'name',
            header: () => <span>Name</span>,
            cell: ({ row }) => <span>{row.original.name}</span>,
        },
        {
            accessorKey: 'email',
            header: () => <span>Email</span>,
            cell: ({ row }) => <span>{row.original.email}</span>,
        },
        {
            accessorKey: 'role',
            header: () => <span>Role</span>,
            cell: ({ row }) => (
                <span className="capitalize">{row.original.role}</span>
            ),
        },
        {
            id: 'actions',
            header: () => <span>Actions</span>,
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Dialog open={openEdit} onOpenChange={setOpenEdit}>
                        <DialogTrigger asChild>
                            <Button
                                variant="ghost"
                                type="button"
                                onClick={() => handleEditClick(row.original)}
                            >
                                Edit Role
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Edit User Role</DialogTitle>
                            </DialogHeader>
                            <UserRoleDialogForm
                                editing={editing}
                                onClose={() => setOpenEdit(false)}
                            />
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="ghost">Close</Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management" />
            <SettingsLayout>
                <div className="p-4">
                    <Card>
                        <CardContent>
                            <DataTable columns={columns} data={users ?? []} />
                        </CardContent>
                    </Card>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}

/**
 * Dialog-scoped form for updating user role.
 */
function UserRoleDialogForm({
    editing,
    onClose,
}: {
    editing: any | null;
    onClose: () => void;
}) {
    const { data, setData, put, processing, errors } = useForm<{
        role: string;
    }>({
        role: editing?.role ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/settings/users/${editing.id}`, {
            onSuccess: () => {
                onClose();
            },
        });
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <FormItem>
                <Label>Role</Label>
                <FormControl>
                    <Select
                        value={data.role}
                        onValueChange={(value) => setData('role', value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="salesperson">
                                Salesperson
                            </SelectItem>
                            <SelectItem value="finance">Finance</SelectItem>
                        </SelectContent>
                    </Select>
                </FormControl>
                {errors.role && (
                    <div className="text-sm text-destructive">
                        {errors.role}
                    </div>
                )}
            </FormItem>

            <div className="flex items-center justify-end gap-2">
                <Button type="submit" disabled={processing}>
                    Save
                </Button>
            </div>
        </form>
    );
}
