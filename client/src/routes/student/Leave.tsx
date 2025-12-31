import React, { useState, useEffect } from 'react';
import { Clock, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { leaveService, type LeaveBalance, type LeaveApplication } from '../../services/leaveService';

const Leave: React.FC = () => {
    const { config } = useSchool();
    const [activeTab, setActiveTab] = useState<'apply' | 'history'>('apply');
    const [balances, setBalances] = useState<LeaveBalance[]>([]);
    const [history, setHistory] = useState<LeaveApplication[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [balData, histData] = await Promise.all([
                leaveService.getBalance(),
                leaveService.getHistory()
            ]);
            setBalances(balData);
            setHistory(histData);
        } catch (error) {
            console.error("Failed to load leave data", error);
        }
    };

    const getRemaining = (type: string) => {
        const bal = balances.find(b => b.leaveType === type);
        return bal ? bal.remaining : null;
    };

    const [formData, setFormData] = useState({
        type: 'Sick Leave',
        fromDate: '',
        toDate: '',
        reason: ''
    });

    const [errors, setErrors] = useState({
        fromDate: false,
        toDate: false,
        reason: false
    });

    const handleSubmit = async () => {
        const newErrors = {
            fromDate: !formData.fromDate,
            toDate: !formData.toDate,
            reason: !formData.reason
        };

        setErrors(newErrors);

        if (newErrors.fromDate || newErrors.toDate || newErrors.reason) {
            alert("Please fill all fields");
            return;
        }

        setLoading(true);
        try {
            await leaveService.applyLeave({
                leaveType: formData.type,
                fromDate: formData.fromDate,
                toDate: formData.toDate,
                reason: formData.reason
            });
            alert("Leave applied successfully!");
            setFormData({ type: 'Sick Leave', fromDate: '', toDate: '', reason: '' });
            setErrors({ fromDate: false, toDate: false, reason: false });
            loadData(); // Refresh history and balance
            setActiveTab('history');
        } catch (error) {
            console.error("Failed to apply leave", error);
            // @ts-ignore
            const msg = error.response?.data || error.message || "Failed to apply leave. Please try again.";
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Balance Cards Removed for Student View as per request */}
            {/* ... */}

            <div className="flex space-x-4 mb-6">
                <button
                    onClick={() => setActiveTab('apply')}
                    className={`flex items-center space-x-2 font-medium px-4 py-2 rounded-t-lg shadow-sm border-t border-x border-gray-200 transition-colors ${activeTab === 'apply' ? 'bg-white text-blue-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                    style={activeTab === 'apply' ? { color: config.themeColor, borderTopColor: config.themeColor } : {}}
                >
                    <FileText className="w-4 h-4" />
                    <span>Apply Leave</span>
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center space-x-2 font-medium px-6 py-2 rounded-t-lg shadow-sm border-t border-x border-gray-200 transition-colors ${activeTab === 'history' ? 'bg-white text-blue-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                    style={activeTab === 'history' ? { color: config.themeColor, borderTopColor: config.themeColor } : {}}
                >
                    <Clock className="w-4 h-4" />
                    <span>Leave History</span>
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                {activeTab === 'apply' ? (
                    <form className="space-y-6 max-w-2xl">
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                                <select
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    {balances.map(b => (
                                        <option key={b.leaveType} value={b.leaveType}>{b.leaveType}</option>
                                    ))}
                                </select>
                                {getRemaining(formData.type) !== null && (
                                    <p className="hidden text-xs text-gray-500 mt-1">
                                        Remaining: <span className="font-bold">{getRemaining(formData.type)}</span> days
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                                <input
                                    type="date"
                                    className={`w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${errors.fromDate ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                                    min={new Date().toISOString().split('T')[0]}
                                    max={`${new Date().getFullYear() + 1}-12-31`}
                                    value={formData.fromDate}
                                    onChange={e => {
                                        setFormData({ ...formData, fromDate: e.target.value });
                                        if (e.target.value) setErrors(prev => ({ ...prev, fromDate: false }));
                                    }}
                                />
                                {errors.fromDate && <p className="text-xs text-red-500 mt-1">Required</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                                <input
                                    type="date"
                                    className={`w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${errors.toDate ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                                    min={new Date().toISOString().split('T')[0]}
                                    max={`${new Date().getFullYear() + 1}-12-31`}
                                    value={formData.toDate}
                                    onChange={e => {
                                        setFormData({ ...formData, toDate: e.target.value });
                                        if (e.target.value) setErrors(prev => ({ ...prev, toDate: false }));
                                    }}
                                />
                                {errors.toDate && <p className="text-xs text-red-500 mt-1">Required</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                            <textarea
                                rows={4}
                                className={`w-full border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${errors.reason ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                                placeholder="Please describe the reason for leave..."
                                value={formData.reason}
                                onChange={e => {
                                    setFormData({ ...formData, reason: e.target.value });
                                    if (e.target.value) setErrors(prev => ({ ...prev, reason: false }));
                                }}
                            />
                            {errors.reason && <p className="text-xs text-red-500 mt-1">Required</p>}
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-4 py-2 text-white rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
                                style={{ backgroundColor: config.themeColor || '#2563eb' }}
                            >
                                {loading ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied On</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {history.length > 0 ? history.map((leave, idx) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {leave.appliedOn ? new Date(leave.appliedOn).toLocaleDateString() : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{leave.leaveType}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(leave.fromDate).toLocaleDateString()} <span className="text-gray-400 mx-1">to</span> {new Date(leave.toDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{leave.reason}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${leave.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                                leave.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {leave.status === 'Approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                                {leave.status === 'Rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                                {leave.status === 'Pending' && <AlertCircle className="w-3 h-3 mr-1" />}
                                                {leave.status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No leave history found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Leave;
