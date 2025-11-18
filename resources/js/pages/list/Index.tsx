import React, { useState, useEffect } from 'react'
import { Head, useForm, Link } from '@inertiajs/react'
import { Button } from '@/components/ui/button'
import { Card, CardTitle, CardContent, CardHeader } from '@/components/ui/card'
import { Pencil, Plus, XCircle, CheckCircle2 } from 'lucide-react'
import AppLayout from '@/layouts/app-layout'
import { type BreadcrumbItem } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface List {
    id: number;
    title: string;
    description: string | null;
    task_count?: number;
}

interface Props {
    Lists: List[];
    flash?: {
        success?: string;
        error?: string;
    };
}

const breadcrumbs: BreadcrumbItem = {
    title: 'Lists',
    href: '/lists'
}

export default function ListIndex({ Lists = [], flash }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [editingList, setEditingList] = useState<List | null>(null);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'success' | 'error'>('success');

    useEffect(() => {
        if (flash?.success) {
            setToastMessage(flash.success);
            setToastType('success');
            setShowToast(true);
        } else if (flash?.error) {
            setToastMessage(flash.error);
            setToastType('error');
            setShowToast(true);
        }
    }, [flash]);

    useEffect(() => {
        if (showToast) {
            const timer = setTimeout(() => {
                setShowToast(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [showToast]);

    const { data, setData, post, put, reset, processing, delete: destroy } = useForm({
        title: '',
        description: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingList) {
            put(`/lists/${editingList.id}`, {
                onSuccess: () => {
                    reset();
                    setEditingList(null);
                    setIsOpen(false);
                }
            });
        } else {
            post('/lists', {
                onSuccess: () => {
                    reset();
                    setIsOpen(false);
                }
            });
        }
    }

    const handleEdit = (list: List) => {
        setEditingList(list);
        setData({
            title: list.title,
            description: list.description || ''
        });
        setIsOpen(true);
    }

    const handleDelete = (listId: number) => {
        if (confirm('Are you sure you want to delete this list?')) {
            console.log("Deleting list:", listId);
            destroy(`/lists/${listId}`);
        }
    }

    return (
        <AppLayout breadcrumbs={[breadcrumbs]}>
            <Head title="Lists" />

            {/* Toast */}
            {showToast && (
                <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 p-4 rounded ${toastType === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {toastType === 'success' ? <CheckCircle2 className="inline mr-2" /> : <XCircle className="inline mr-2" />}
                    <span>{toastMessage}</span>
                </div>
            )}
            <div className='px-4 flex flex-col gap-4'>
                <div className="flex justify-between items-center mb-4 mt-4">
                    <h1 className="text-2xl font-bold">Lists</h1>

                    {/* New List Button */}
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button onClick={() => { reset(); setEditingList(null); }} className="flex items-center gap-2">
                                <Plus size={16} /> New List
                            </Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingList ? 'Edit List' : 'Create New List'}</DialogTitle>
                                {/* Cross button is built-in via Dialog close (Esc or clicking outside) */}
                            </DialogHeader>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={e => setData('title', e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e: { target: { value: string } }) => setData('description', e.target.value)}
                                    />
                                </div>

                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {editingList ? 'Update' : 'Create'}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Example list rendering */}
                <div className="grid grid-cols-3 w-auto gap-4">
                    {Lists.map(list => (
                        <Card key={list.id}>
                            <CardHeader>
                                <CardTitle>{list.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p>{list.description}</p>
                                <div className="flex gap-2 mt-2">
                                    <Button variant="outline" size="sm" onClick={() => handleEdit(list)}>
                                        <Pencil size={14} /> Edit
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(list.id)}>
                                        <XCircle size={14} /> Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

        </AppLayout>
    )
}
