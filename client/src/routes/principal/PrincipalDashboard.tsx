import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LeaveRequest {
    leaveId: number;
    teacherName: string;
    leaveType: string;
    fromDate: string;
    toDate: string;
    reason: string;
    status: string;
    appliedOn: string;
}

const PrincipalDashboard: React.FC = () => {
    const { user, token } = useAuth();
    const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
    const [stats, setStats] = useState({ teachers: 12, students: 450, leaves: 0 }); // Mock stats for now

    useEffect(() => {
        fetchPendingLeaves();
    }, []);

    const fetchPendingLeaves = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5243/api'}/Leave/pending`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setPendingLeaves(data);
                setStats(prev => ({ ...prev, leaves: data.length }));
            }
        } catch (error) {
            console.error("Failed to fetch leaves", error);
        }
    };

    const handleApproval = async (id: number, status: 'Approved' | 'Rejected') => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5243/api'}/Leave/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(status)
            });

            if (response.ok) {
                // Refresh list
                fetchPendingLeaves();
                alert(`Leave request ${status}`);
            }
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Principal Dashboard</h1>
                    <p className="text-gray-500">Welcome back, {user?.firstName}</p>
                </div>
            </header>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Total Teachers</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.teachers}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Total Students</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.students}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">Pending Approvals</p>
                    <p className="text-3xl font-bold text-orange-500 mt-2">{stats.leaves}</p>
                </div>
            </div>

            {/* Leave Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">Pending Leave Requests</h2>
                    <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium">
                        {pendingLeaves.length} Pending
                    </span>
                </div>

                {pendingLeaves.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No pending leave requests found.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {pendingLeaves.map((leave) => (
                            <div key={leave.leaveId} className="p-6 hover:bg-gray-50 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="font-semibold text-gray-900">{leave.teacherName}</span>
                                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">
                                                {leave.leaveType}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                Applied: {new Date(leave.appliedOn).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-600 mb-3">
                                            <p><span className="font-medium">Date:</span> {new Date(leave.fromDate).toLocaleDateString()} - {new Date(leave.toDate).toLocaleDateString()}</p>
                                            <p className="mt-1"><span className="font-medium">Reason:</span> {leave.reason}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleApproval(leave.leaveId, 'Approved')}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => handleApproval(leave.leaveId, 'Rejected')}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                                        >
                                            <XCircle className="w-4 h-4" />
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PrincipalDashboard;
