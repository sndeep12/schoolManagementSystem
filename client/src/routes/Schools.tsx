import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantService } from '../services/tenantService';
import { PlusIcon, TrashIcon } from '@heroicons/react/20/solid';
import CreateSchoolModal from '../components/modals/CreateSchoolModal';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';

export default function Schools() {
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: schools, isLoading, error } = useQuery({
        queryKey: ['tenants'],
        queryFn: tenantService.getAll,
    });

    const deleteMutation = useMutation({
        mutationFn: tenantService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
        },
    });

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this school?')) {
            deleteMutation.mutate(id);
        }
    };

    const columns = useMemo(() => [
        { header: 'Name', accessor: 'name' as const },
        { header: 'Address', accessor: 'address' as const },
        { header: 'Email', accessor: 'contactEmail' as const },
        {
            header: 'Status',
            accessor: (school: any) => <StatusBadge isActive={school.isActive} />
        },
    ], []);

    if (isLoading) return <div className="p-4">Loading...</div>;
    if (error) return <div className="p-4 text-red-500">Error loading schools</div>;

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <CreateSchoolModal open={open} setOpen={setOpen} />
            <PageHeader
                title="Schools"
                description="A list of all the schools (tenants) in your account."
                action={{
                    label: 'Add School',
                    onClick: () => setOpen(true),
                    icon: PlusIcon
                }}
            />
            <DataTable
                data={schools || []}
                columns={columns}
                keyField="id"
                actions={(school: any) => (
                    <button
                        onClick={() => handleDelete(school.id)}
                        className="text-red-600 hover:text-red-900"
                    >
                        <TrashIcon className="h-5 w-5" aria-hidden="true" />
                        <span className="sr-only">Delete, {school.name}</span>
                    </button>
                )}
            />
        </div>
    );
}
