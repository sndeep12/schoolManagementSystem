import api from './api';

export interface Branch {
    id: string;
    tenantId: string;
    name: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
    createdAt: string;
    isActive: boolean;
}

export interface CreateBranchDto {
    tenantId: string;
    name: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
}

export const branchService = {
    getAll: async (tenantId?: string) => {
        const params = tenantId ? { tenantId } : {};
        const response = await api.get<Branch[]>('/branches', { params });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<Branch>(`/branches/${id}`);
        return response.data;
    },

    create: async (branch: CreateBranchDto): Promise<Branch> => {
        const response = await api.post<Branch>('/branches', branch);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/branches/${id}`);
    },
};
