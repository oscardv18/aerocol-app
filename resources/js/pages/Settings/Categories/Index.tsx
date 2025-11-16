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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SettingsLayout from '@/layouts/settings/layout';
import { Head, router, useForm } from '@inertiajs/react';
import { type ColumnDef } from '@tanstack/react-table';
import { useEffect, useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings Categories',
        href: '/settings/categories',
    },
];

export default function Index({ categories }: { categories: any[] }) {
    const [openCreate, setOpenCreate] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [editing, setEditing] = useState<any | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<any | null>(null);

    function handleCreateClick() {
        setEditing(null);
    }

    function handleEditClick(category: any) {
        setEditing(category);
    }

    function destroyCategory(cat: any) {
        setDeleteTarget(cat);
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: 'name',
            header: () => <span>Name</span>,
            cell: ({ row }) => <span>{row.original.name}</span>,
        },
        {
            accessorKey: 'description',
            header: () => <span>Description</span>,
            cell: ({ row }) => <span>{row.original.description ?? '-'}</span>,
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
                                Edit
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Edit category</DialogTitle>
                            </DialogHeader>
                            <CategoryDialogForm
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
                    <Button
                        variant="ghost"
                        type="button"
                        onClick={() => destroyCategory(row.original)}
                        className="text-destructive"
                    >
                        Delete
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />
            <SettingsLayout>
                <div className="p-4">
                    <Card>
                        <CardContent>
                            <DataTable
                                columns={columns}
                                data={categories ?? []}
                                toolbarRight={() => (
                                    <div className="flex items-center gap-2">
                                        <Dialog
                                            open={openCreate}
                                            onOpenChange={setOpenCreate}
                                        >
                                            <DialogTrigger asChild>
                                                <Button
                                                    type="button"
                                                    onClick={handleCreateClick}
                                                >
                                                    New category
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>
                                                        New category
                                                    </DialogTitle>
                                                </DialogHeader>
                                                <CategoryDialogForm
                                                    editing={editing}
                                                    onClose={() =>
                                                        setOpenCreate(false)
                                                    }
                                                />
                                                <DialogFooter>
                                                    <DialogClose asChild>
                                                        <Button variant="ghost">
                                                            Close
                                                        </Button>
                                                    </DialogClose>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                )}
                            />
                        </CardContent>
                    </Card>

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
                                    Delete category
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    Are you sure you want to delete "
                                    {deleteTarget?.name}"? This action cannot be
                                    undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => {
                                        if (deleteTarget) {
                                            router.delete(
                                                `/settings/categories/${deleteTarget.id}`,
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
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}

/**
 * Dialog-scoped single-form for create/update categories.
 */
function CategoryDialogForm({
    editing,
    onClose,
}: {
    editing: any | null;
    onClose: () => void;
}) {
    const { data, setData, post, put, processing, errors, reset } = useForm<{
        name: string;
        description: string;
    }>({
        name: '',
        description: '',
    });

    useEffect(() => {
        if (editing) {
            setData({
                name: editing.name ?? '',
                description: editing.description ?? '',
            });
        } else {
            setData({
                name: '',
                description: '',
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editing]);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (editing?.id) {
            put(`/settings/categories/${editing.id}`, {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            });
        } else {
            post('/settings/categories', {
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
                <Label>Description</Label>
                <FormControl>
                    <Input
                        name="description"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                    />
                </FormControl>
            </FormItem>

            <div className="flex items-center justify-end gap-2">
                <Button type="submit" disabled={processing}>
                    {editing ? 'Save changes' : 'Create'}
                </Button>
            </div>
        </form>
    );
}
