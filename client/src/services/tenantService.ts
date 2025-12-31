import api from './api';

export interface Tenant {
    id: string;
    name: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
    createdAt: string;
    isActive: boolean;
}

export interface CreateTenantDto {
    name: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
}

export const tenantService = {
    getAll: async () => {
        const response = await api.get<Tenant[]>('/tenants');
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<Tenant>(`/tenants/${id}`);
        return response.data;
    },

    create: async (tenant: CreateTenantDto): Promise<Tenant> => {
        const response = await api.post<Tenant>('/tenants', tenant);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/tenants/${id}`);
    },
};
