import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Save, RefreshCw } from 'lucide-react';

interface LeaveEntitlement {
    id: number;
    role: string;
    leaveType: string;
    totalDays: number;
}

const LeaveConfiguration: React.FC = () => {
    const { token } = useAuth();
    const [entitlements, setEntitlements] = useState<LeaveEntitlement[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        fetchEntitlements();
    }, []);

    const fetchEntitlements = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/Leave/entitlements`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setEntitlements(data);
            }
        } catch (error) {
            console.error("Failed to fetch config", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await fetch(`${API_URL}/Leave/entitlements`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(entitlements)
            });
            if (response.ok) {
                alert("Configuration saved successfully!");
            } else {
                alert("Failed to save configuration.");
            }
        } catch (error) {
            console.error("Error saving config", error);
            alert("Error saving configuration.");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (id: number, value: string) => {
        const days = parseInt(value) || 0;
        setEntitlements(prev => prev.map(e => e.id === id ? { ...e, totalDays: days } : e));
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading configurations...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Leave Configuration</h1>
                <div className="flex gap-2">
                    <button
                        onClick={fetchEntitlements}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="Refresh"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Days / Year</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {entitlements.map((ent) => (
                            <tr key={ent.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{ent.role}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ent.leaveType}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    <input
                                        type="number"
                                        min="0"
                                        value={ent.totalDays}
                                        onChange={(e) => handleChange(ent.id, e.target.value)}
                                        className="w-24 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {entitlements.length === 0 && (
                    <div className="p-8 text-center text-gray-500">No configurations found.</div>
                )}
            </div>
        </div>
    );
};

export default LeaveConfiguration;
