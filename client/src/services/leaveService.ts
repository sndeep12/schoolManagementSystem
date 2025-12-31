import { apiClient } from './apiClient';

export interface LeaveEntitlement {
    id: number;
    role: string;
    leaveType: string;
    totalDays: number;
}

export interface LeaveBalance {
    leaveType: string;
    total: number;
    used: number;
    remaining: number;
}

export interface LeaveApplication {
    leaveId?: number;
    leaveType: string;
    fromDate: string;
    toDate: string;
    reason: string;
    status?: string;
    appliedOn?: string;
}

export const leaveService = {
    getBalance: async () => {
        return await apiClient.get<LeaveBalance[]>('/Leave/balance');
    },

    getHistory: async () => {
        return await apiClient.get<LeaveApplication[]>('/Leave/history');
    },

    applyLeave: async (data: LeaveApplication) => {
        return await apiClient.post<LeaveApplication>('/Leave/apply', data);
    },

    getEntitlements: async () => {
        return await apiClient.get<LeaveEntitlement[]>('/Leave/entitlements');
    },

    updateEntitlements: async (updates: LeaveEntitlement[]) => {
        return await apiClient.put<LeaveEntitlement[]>('/Leave/entitlements', updates);
    }
};
