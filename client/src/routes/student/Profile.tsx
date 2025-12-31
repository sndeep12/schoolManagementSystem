import React, { useState, useEffect } from 'react';
import { Download, MessageSquare, AlertCircle, Loader2 } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';

const Profile: React.FC = () => {
    const { studentId, isLoading: contextLoading } = useCurrentStudent();
    const [activeTab, setActiveTab] = useState('Profile');
    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (contextLoading) return;

        const fetchProfile = async () => {
            try {
                setLoading(true);
                const url = studentId ? `/Students/me?studentId=${studentId}` : '/Students/me';

                const data = await apiClient.get<any>(url);
                setProfileData(data);
                setError(null);
            } catch (err: any) {
                console.error("Failed to fetch profile:", err);
                setError("Failed to load profile data. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [studentId, contextLoading]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-500">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                <p className="text-lg font-medium">Loading profile information...</p>
            </div>
        );
    }

    if (error || !profileData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-red-500 p-6 text-center">
                <AlertCircle className="w-12 h-12 mb-4" />
                <h2 className="text-xl font-bold mb-2">Error</h2>
                <p>{error || "Could not retrieve profile data."}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    const { details: studentDetails, fees: feesData, documents: documentsData, behaviour: behaviourData } = profileData;
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Profile':
                return (
                    <div className="space-y-8 animate-fadeIn">

                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12 text-sm">
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Admission Date</span>
                                <span className="font-medium text-gray-700">{studentDetails.admissionDate}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Date Of Birth</span>
                                <span className="font-medium text-gray-700">{studentDetails.dob}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Category</span>
                                <span className="font-medium text-gray-700">{studentDetails.category || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Mobile Number</span>
                                <span className="font-medium text-gray-700">{studentDetails.mobile || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Caste</span>
                                <span className="font-medium text-gray-700">{studentDetails.caste || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Email</span>
                                <span className="font-medium text-gray-700">{studentDetails.email || "N/A"}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-gray-500">Medical History</span>
                                <span className="font-medium text-gray-700">{studentDetails.medicalHistory || "None"}</span>
                            </div>
                        </div>

                        {/* Parents */}
                        <div className="bg-gray-50 rounded p-4 border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-700 mb-3 border-b border-gray-200 pb-2">Parent / Guardian Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Father Name</span><span className="font-medium text-gray-800">{studentDetails.parents.father.name || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Father Phone</span><span className="font-medium text-gray-800">{studentDetails.parents.father.phone || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Father Occupation</span><span className="font-medium text-gray-800">{studentDetails.parents.father.job || "N/A"}</span></div>
                                <div className="col-span-1 md:col-span-2 border-b border-gray-200 my-1"></div>
                                <div className="flex justify-between"><span className="text-gray-500">Mother Name</span><span className="font-medium text-gray-800">{studentDetails.parents.mother.name || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Mother Phone</span><span className="font-medium text-gray-800">{studentDetails.parents.mother.phone || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Mother Occupation</span><span className="font-medium text-gray-800">{studentDetails.parents.mother.job || "N/A"}</span></div>
                                <div className="col-span-1 md:col-span-2 border-b border-gray-200 my-1"></div>
                                <div className="flex justify-between"><span className="text-gray-500">Guardian Name</span><span className="font-medium text-gray-800">{studentDetails.parents.guardian.name || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Guardian Email</span><span className="font-medium text-gray-800">{studentDetails.parents.guardian.email || "N/A"}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Guardian Relation</span><span className="font-medium text-gray-800">{studentDetails.parents.guardian.relation || "N/A"}</span></div>
                            </div>
                        </div>

                        {/* Transport & Hostel */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-gray-50 p-4 rounded border border-gray-100">
                                <h3 className="text-sm font-bold text-gray-700 mb-2">Transport Details</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-gray-500">Route</span><span>{studentDetails.transport.route || "N/A"}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-500">Vehicle</span><span>{studentDetails.transport.vehicle || "N/A"}</span></div>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-4 rounded border border-gray-100">
                                <h3 className="text-sm font-bold text-gray-700 mb-2">Hostel Details</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-gray-500">Name</span><span>{studentDetails.hostel.name || "N/A"}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-500">Room</span><span>{studentDetails.hostel.room || "N/A"}</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'Fees':
                return (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fees Group</th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment ID</th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Paid</th>
                                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 text-xs text-center">
                                {feesData.length > 0 ? feesData.map((fee: any, idx: number) => (
                                    <tr key={idx} className={`hover:bg-gray-50 ${fee.status === 'Pending' ? 'bg-red-50/30' : ''}`}>
                                        <td className="px-3 py-4 font-medium text-gray-900">{fee.name}</td>
                                        <td className="px-3 py-4 text-gray-500">{fee.dueDate}</td>
                                        <td className="px-3 py-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-semibold text-white 
                                                ${fee.status === 'Completed' ? 'bg-green-500' : fee.status === 'Pending' ? 'bg-red-500' : 'bg-yellow-500'}`}>
                                                {fee.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-4 text-right text-red-500 font-medium">{fee.amount}</td>
                                        <td className="px-3 py-4 text-gray-500">{fee.id}</td>
                                        <td className="px-3 py-4 text-gray-500">{fee.mode}</td>
                                        <td className="px-3 py-4 text-gray-500">{fee.date}</td>
                                        <td className="px-3 py-4 text-right text-gray-900">{fee.paid}</td>
                                        <td className="px-3 py-4 text-right text-gray-900">{fee.balance}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-10 text-center text-gray-500">No payment records found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                );
            case 'Documents':
                return (
                    <div className="space-y-4">
                        <div className="flex justify-end">
                            <button className="bg-gray-700 text-white px-3 py-1.5 rounded text-sm flex items-center gap-2 hover:bg-gray-800">
                                <Download size={14} /> Upload Documents
                            </button>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">File Name</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {documentsData.length > 0 ? documentsData.map((doc: any, idx: number) => (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{doc.documentName}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{doc.fileName}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-gray-500 hover:text-gray-700"><Download size={16} /></button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-10 text-center text-gray-500">No documents uploaded.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                );
            case 'Student Behaviour':
                return (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Point</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assign By</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {behaviourData.length > 0 ? behaviourData.map((item: any, idx: number) => (
                                    <tr key={idx} className={item.point < 0 ? 'bg-red-50' : ''}>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.title}</td>
                                        <td className="px-6 py-4 text-sm font-medium">{item.point > 0 ? `+${item.point}` : item.point}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{item.date}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={item.description}>{item.description}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{item.assignedBy}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-gray-400 hover:text-gray-600"><MessageSquare size={16} /></button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-10 text-center text-gray-500">No behavior records found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                );
            default:
                return <div className="p-8 text-center text-gray-500">Content for {activeTab} coming soon...</div>;
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 p-6 items-start">
            {/* Left Sidebar Profile Card */}
            <div className="w-full lg:w-80 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden shrink-0">
                <div className="bg-blue-50 p-6 flex flex-col items-center border-b border-gray-100">
                    <img
                        src={studentDetails?.profileImage || `https://ui-avatars.com/api/?name=${studentDetails?.name}&background=0D8ABC&color=fff`}
                        alt="Profile"
                        className="w-24 h-24 rounded-full border-4 border-white shadow-sm mb-3 object-cover"
                    />
                    <h2 className="text-xl font-bold text-gray-800">{studentDetails.name}</h2>
                    <div className="text-sm text-gray-500 mt-1">Admission No <span className="text-blue-600 font-medium">{studentDetails.admissionNo}</span></div>
                    <div className="text-sm text-gray-500">Roll Number <span className="text-blue-600 font-medium">{studentDetails.rollNumber || "N/A"}</span></div>
                </div>

                <div className="p-0 text-center">
                    <div className="flex justify-between px-6 py-3 border-b border-gray-100 text-sm">
                        <span className="font-semibold text-gray-700">Class</span>
                        <span className="text-blue-500">{studentDetails.class || "N/A"}</span>
                    </div>
                    <div className="flex justify-between px-6 py-3 border-b border-gray-100 text-sm">
                        <span className="font-semibold text-gray-700">Section</span>
                        <span className="text-gray-600">{studentDetails.section || "N/A"}</span>
                    </div>
                    <div className="flex justify-between px-6 py-3 border-b border-gray-100 text-sm">
                        <span className="font-semibold text-gray-700">Gender</span>
                        <span className="text-gray-600">{studentDetails.gender !== null ? (studentDetails.gender === 0 ? "Male" : "Female") : "N/A"}</span>
                    </div>
                    <div className="flex justify-between px-6 py-3 border-b border-gray-100 text-sm">
                        <span className="font-semibold text-gray-700">Blood Group</span>
                        <span className="text-blue-500">{studentDetails.bloodGroup || "N/A"}</span>
                    </div>
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                        <span className="font-semibold text-gray-700 text-sm">Barcode</span>
                        <div className="flex flex-col items-center">
                            <div className="h-8 w-24 bg-gray-800 mb-1"></div>
                            <span className="text-[10px]">{studentDetails.admissionNo}</span>
                        </div>
                    </div>
                    <div className="px-6 py-4">
                        <button className="w-full flex items-center justify-center gap-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded py-2 text-sm font-medium transition-colors">
                            <Download size={16} /> Download Resume
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Side Tabs */}
            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 w-full min-w-0">
                <div className="border-b border-gray-200 overflow-x-auto flex scrollbar-hide">
                    {['Profile', 'Fees', 'Attendance', 'Documents', 'Timeline', 'Student Behaviour'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 
                                ${activeTab === tab
                                    ? 'border-orange-500 text-gray-800 bg-orange-50'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                <div className="p-6">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default Profile;
