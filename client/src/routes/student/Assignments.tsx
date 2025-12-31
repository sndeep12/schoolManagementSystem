import React, { useState, useEffect } from 'react';
import { Search, Copy, FileSpreadsheet, FileText, Printer, MoreHorizontal, Menu } from 'lucide-react';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';

interface Assignment {
    id: number;
    class: string;
    section: string;
    subject: string;
    subjectCode: string;
    homeworkDate: string;
    submissionDate: string;
    evaluationDate?: string;
    maxMarks: number;
    marksObtained?: number;
    note?: string;
    status: 'Submitted' | 'Pending' | 'Evaluated';
}

const Homework: React.FC = () => {
    const { studentId, isLoading: contextLoading } = useCurrentStudent();
    const [activeTab, setActiveTab] = useState<'upcoming' | 'closed'>('upcoming');
    const [searchTerm, setSearchTerm] = useState('');
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
    const [submissionMessage, setSubmissionMessage] = useState('Done');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [isFetching, setIsFetching] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        if (contextLoading) return;

        const fetchAssignments = async () => {
            setIsFetching(true);
            try {
                const token = localStorage.getItem('token');
                const url = `${API_URL}/StudentAssignment?studentId=${studentId || ''}`;
                const response = await fetch(url, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAssignments(data);
                }
            } catch (error) {
                console.error("Failed to fetch assignments", error);
            } finally {
                setIsFetching(false);
            }
        };

        fetchAssignments();
    }, [studentId, contextLoading]);

    const handleActionClick = (assignment: Assignment) => {
        setSelectedAssignment(assignment);
        setUploadModalOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (!selectedAssignment) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('AssignmentId', selectedAssignment.id.toString());
            if (studentId) {
                formData.append('StudentId', studentId.toString());
            }
            formData.append('Message', submissionMessage);
            if (selectedFile) {
                formData.append('File', selectedFile);
            }

            const token = localStorage.getItem('token');

            const response = await fetch(`${API_URL}/StudentAssignment/submit`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || 'Submission failed');
            }

            alert("Assignment submitted successfully!");
            setUploadModalOpen(false);
            setSelectedFile(null);

            // Refresh list
            const url = `${API_URL}/StudentAssignment?studentId=${studentId || ''}`;
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAssignments(data);
            }
        } catch (error: any) {
            console.error("Submission failed", error);
            alert(`Failed to submit: ${error.message}`);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Homework</h1>
                <button className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded shadow hover:bg-gray-700 transition-colors">
                    Daily Assignment
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'upcoming'
                            ? 'border-orange-500 text-gray-800'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Upcoming Homework
                    </button>
                    <button
                        onClick={() => setActiveTab('closed')}
                        className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'closed'
                            ? 'border-orange-500 text-gray-800'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Closed Homework
                    </button>
                </div>

                {/* Toolbar */}
                <div className="p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="relative w-full sm:w-64">
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-8 pr-4 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none transition-shadow"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-2 w-4 h-4 text-gray-400" />
                    </div>

                    <div className="flex items-center space-x-2 text-gray-500">
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="Copy"><Copy size={16} /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="Excel"><FileSpreadsheet size={16} /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="CSV"><FileText size={16} /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="PDF"><FileText size={16} /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="Print"><Printer size={16} /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded" title="Columns"><MoreHorizontal size={16} /></button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-[#f9fafb]">
                            <tr>
                                {['Class', 'Section', 'Subject', 'Homework Date', 'Submission Date', 'Evaluation Date', 'Max Marks', 'Marks Obtained', 'Note', 'Status', 'Action'].map((header) => (
                                    <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {assignments.map((assignment) => (
                                <tr key={assignment.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.class}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.section}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {assignment.subject} ({assignment.subjectCode})
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.homeworkDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.submissionDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.evaluationDate || ''}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.maxMarks.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.marksObtained || ''}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.note || ''}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold text-white rounded-sm ${assignment.status === 'Submitted' ? 'bg-blue-400' :
                                                assignment.status === 'Evaluated' ? 'bg-green-400' :
                                                    'bg-orange-400'
                                            }`}>
                                            {assignment.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative">
                                        <div className="group relative inline-block text-left">
                                            <button className="text-gray-400 hover:text-gray-600 focus:outline-none">
                                                <Menu size={16} />
                                            </button>
                                            {/* Dropdown Menu */}
                                            <div className="hidden group-hover:block absolute right-0 z-10 w-40 mt-1 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                                <div className="py-1">
                                                    <button
                                                        onClick={() => handleActionClick(assignment)}
                                                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                                    >
                                                        Upload
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {assignments.length === 0 && !isFetching && (
                                <tr>
                                    <td colSpan={11} className="px-6 py-10 text-center text-gray-500">
                                        No data available in table
                                    </td>
                                </tr>
                            )}
                            {isFetching && (
                                <tr>
                                    <td colSpan={11} className="px-6 py-10 text-center text-gray-500">
                                        Loading assignments...
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Mock) */}
                <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
                    <p className="text-sm text-gray-700">
                        Records: 1 to {assignments.length} of {assignments.length}
                    </p>
                    <div className="flex gap-1">
                        <button className="px-2 py-1 border border-gray-300 rounded text-xs text-gray-500 hover:bg-gray-50">{'<'}</button>
                        <button className="px-2 py-1 border border-gray-300 bg-gray-100 rounded text-xs font-medium text-gray-700">1</button>
                        <button className="px-2 py-1 border border-gray-300 rounded text-xs text-gray-500 hover:bg-gray-50">{'>'}</button>
                    </div>
                </div>
            </div>

            {/* Upload Modal (Matching screenshot) */}
            {uploadModalOpen && selectedAssignment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl flex overflow-hidden lg:h-3/4">
                        {/* Left Side: Form */}
                        <div className="flex-1 p-8 space-y-6 overflow-y-auto">
                            <h2 className="text-xl font-bold text-gray-800 border-b pb-4">Homework Details</h2>

                            <div>
                                <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
                                <p className="text-sm text-gray-600 pb-4 border-b border-gray-100">Submit homework before last date.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Message <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded p-2.5 text-sm focus:ring-1 focus:ring-orange-500 outline-none"
                                    value={submissionMessage}
                                    onChange={(e) => setSubmissionMessage(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Attach Document</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 relative transition-colors">
                                    <input
                                        type="file"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={handleFileChange}
                                    />
                                    <div className="flex flex-col items-center justify-center text-gray-500">
                                        <div className="mb-2 text-2xl">☁️</div>
                                        <p className="text-sm">{selectedFile ? selectedFile.name : "Drag and drop a file here or click"}</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={uploading}
                                className="px-6 py-2.5 bg-gray-600 text-white text-sm font-medium rounded shadow hover:bg-gray-700 disabled:opacity-50 transition-colors"
                            >
                                {uploading ? 'Saving...' : 'Save'}
                            </button>
                        </div>

                        {/* Right Side: Summary */}
                        <div className="w-80 bg-gray-50 p-8 border-l border-gray-200 text-sm overflow-y-auto flex flex-col h-full">
                            <h3 className="font-bold text-gray-700 mb-6 text-lg">Summary</h3>

                            <div className="space-y-4 flex-1">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>📅</span> <strong>Homework Date:</strong> {selectedAssignment.homeworkDate}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>📅</span> <strong>Submission Date:</strong> {selectedAssignment.submissionDate}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <span>📅</span> <strong>Evaluation Date:</strong> {selectedAssignment.evaluationDate || '-'}
                                </div>

                                <div className="pt-4 border-t border-gray-200 space-y-2">
                                    <p className="text-gray-600"><strong>Created By:</strong> Joe Black (9000)</p>
                                    <p className="text-gray-600"><strong>Evaluated By:</strong> Joe Black (9000)</p>
                                    <p className="text-gray-600"><strong>Class:</strong> {selectedAssignment.class}</p>
                                    <p className="text-gray-600"><strong>Section:</strong> {selectedAssignment.section}</p>
                                    <p className="text-gray-600"><strong>Subject:</strong> {selectedAssignment.subject} ({selectedAssignment.subjectCode})</p>
                                </div>

                                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                                    <span className="font-bold text-gray-700">Status:</span>
                                    <span className="px-2 py-0.5 text-xs font-semibold text-white bg-orange-400 rounded-sm">{selectedAssignment.status}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setUploadModalOpen(false)}
                                className="mt-auto pt-6 text-xs text-gray-400 underline hover:text-gray-600 self-start"
                            >Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Homework;
