import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

interface PaymentDue {
    title: string;
    amount: number;
    dueDate: string;
}

export default function Payments() {
    const [dues, setDues] = useState<PaymentDue[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const { token } = useAuth();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        fetchDues();
    }, []);

    const fetchDues = async () => {
        try {
            const res = await fetch(`${API_URL}/Payments/pending`, { // Assuming endpoint exists or mocking it
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setDues(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async (amount: number) => {
        if (!confirm(`Proceed to pay ₹${amount}? This is a mock payment.`)) return;

        setProcessing(true);
        try {
            const res = await fetch(`${API_URL}/Payments/pay`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    studentId: 1, // hardcoded for demo, normally from selection
                    amount: amount,
                    method: 'Card'
                })
            });

            if (res.ok) {
                alert('Payment Successful!');
                fetchDues(); // Refresh
            } else {
                alert('Payment Failed');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8">Loading Payments...</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Fee Payments</h1>
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {dues.map((due, idx) => (
                            <tr key={idx}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{due.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(due.dueDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{due.amount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handlePay(due.amount)}
                                        disabled={processing}
                                        className="text-indigo-600 hover:text-indigo-900 disabled:opacity-50"
                                    >
                                        {processing ? 'Processing...' : 'Pay Now'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {dues.length === 0 && (
                    <div className="p-6 text-center text-gray-500">No pending dues. Great job!</div>
                )}
            </div>
        </div>
    );
}
