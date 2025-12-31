import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { branchService } from '../services/branchService';
import { PlusIcon, TrashIcon } from '@heroicons/react/20/solid';
import CreateBranchModal from '../components/modals/CreateBranchModal';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';

export default function Branches() {
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: branches, isLoading, error } = useQuery({
        queryKey: ['branches'],
        queryFn: () => branchService.getAll(),
    });

    const deleteMutation = useMutation({
        mutationFn: branchService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['branches'] });
        },
    });

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this branch?')) {
            deleteMutation.mutate(id);
        }
    };

    const columns = useMemo(() => [
        { header: 'Name', accessor: 'name' as const },
        { header: 'Address', accessor: 'address' as const },
        { header: 'Email', accessor: 'contactEmail' as const },
        {
            header: 'Status',
            accessor: (branch: any) => <StatusBadge isActive={branch.isActive} />
        },
    ], []);

    if (isLoading) return <div className="p-4">Loading...</div>;
    if (error) return <div className="p-4 text-red-500">Error loading branches</div>;

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <CreateBranchModal open={open} setOpen={setOpen} />
            <PageHeader
                title="Branches"
                description="A list of all the branches across all schools."
                action={{
                    label: 'Add Branch',
                    onClick: () => setOpen(true),
                    icon: PlusIcon
                }}
            />
            <DataTable
                data={branches || []}
                columns={columns}
                keyField="id"
                actions={(branch: any) => (
                    <button
                        onClick={() => handleDelete(branch.id)}
                        className="text-red-600 hover:text-red-900"
                    >
                        <TrashIcon className="h-5 w-5" aria-hidden="true" />
                        <span className="sr-only">Delete, {branch.name}</span>
                    </button>
                )}
            />
        </div>
    );
}
