import api from './api';

export interface User {
    id: string;
    tenantId: string;
    branchId?: string;
    firstName: string;
    lastName: string;
    email: string;
    role: number; // Enum value
    profilePictureUrl?: string;
    createdAt: string;
    isActive: boolean;
}

export interface CreateUserDto {
    tenantId: string;
    branchId?: string;
    firstName: string;
    lastName: string;
    email: string;
    role: number;
    password?: string;
    profilePicture?: File;
}

export const userService = {
    getAll: async (tenantId?: string, branchId?: string, email?: string) => {
        const params: any = {};
        if (tenantId) params.tenantId = tenantId;
        if (branchId) params.branchId = branchId;
        if (email) params.email = email;

        const response = await api.get<User[]>('/users', { params });
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<User>(`/users/${id}`);
        return response.data;
    },

    create: async (user: CreateUserDto): Promise<User> => {
        const formData = new FormData();
        formData.append('tenantId', user.tenantId);
        if (user.branchId) formData.append('branchId', user.branchId);
        formData.append('firstName', user.firstName);
        formData.append('lastName', user.lastName);
        formData.append('email', user.email);
        formData.append('role', user.role.toString());
        if (user.password) formData.append('password', user.password);
        if (user.profilePicture) formData.append('profilePicture', user.profilePicture);

        const response = await api.post<User>('/users', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/users/${id}`);
    },
};
