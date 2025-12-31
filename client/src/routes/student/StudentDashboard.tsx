import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { FileText, AlertCircle } from 'lucide-react';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import PendingActions from '../../components/dashboard/PendingActions';

interface DashboardData {
    student: {
        studentId: number;
        name: string;
        class: string;
        admissionNo: string;
        attendance: string;
    };
    schoolName: string;
    subjects: { subject: string; progress: number }[];
    upcomingClasses: { subject: string; teacherName: string; roomNo: string; time: string; image?: string }[];
    homework: { title: string; subject: string; dueDate: string; status: string; description?: string }[];
    libraryBooks: { bookNo: string; title: string; issueDate: string; dueReturn: string; status: string }[];
    teachers: { name: string; role: string; image?: string }[];
    notices: { title: string; date: string }[];
    pendingActions: { type: 'Library' | 'Fee' | 'Exam' | 'Event'; title: string; date: string; isUrgent: boolean }[];
    siblings: { studentId: number; firstName: string; lastName: string; image?: string }[];
}

const StudentDashboard: React.FC = () => {
    const { studentId, isLoading: contextLoading } = useCurrentStudent();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (contextLoading) return;
        loadDashboard(studentId ? studentId.toString() : null);
    }, [studentId, contextLoading]);

    const loadDashboard = async (studentId?: string | null) => {
        setLoading(true);
        try {
            const url = studentId ? `/Dashboard/student?studentId=${studentId}` : '/Dashboard/student';
            const res = await apiClient.get<DashboardData>(url);
            setData(res);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;
    if (!data) return <div className="p-8 text-center text-red-500">Failed to load dashboard data.</div>;

    return (
        <div className="p-4 space-y-6">
            {/* Top Profile Card */}
            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 flex flex-col md:flex-row gap-6">
                    <div className="shrink-0">
                        {/* Profile Image (Using UI Avatars for verified generic look) */}
                        <img
                            src={`https://ui-avatars.com/api/?name=${data.student.name}&background=0D8ABC&color=fff&size=128`}
                            alt="Student"
                            className="w-32 h-32 rounded object-cover border-4 border-gray-100"
                        />
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">Welcome, {data.student.name}! Keep Going</h2>
                                <p className="text-gray-600 mt-1 text-sm">
                                    Your current attendance is <span className="font-bold text-green-600">{data.student.attendance}</span> which is above 75.00% of minimum attendance mark.
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-4">
                            <div className="bg-gray-100 px-3 py-1 rounded text-sm text-gray-600 font-medium">
                                Admission No: <span className="font-bold text-gray-800">{data.student.admissionNo}</span>
                            </div>
                        </div>
                    </div>

                    {/* Notice Board Widget (Right Side of Top Banner) */}
                    <div className="w-full md:w-1/3 bg-gray-50 rounded border border-gray-100 p-4">
                        <div className="flex items-center justify-between mb-3 border-b border-gray-200 pb-2">
                            <h3 className="font-bold text-gray-700">Notice Board</h3>
                        </div>
                        <div className="space-y-3">
                            {data.notices.map((notice, idx) => (
                                <div key={idx} className="flex items-center gap-3 w-full">
                                    <FileText size={16} className="text-red-500 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-gray-600 hover:text-blue-600 cursor-pointer truncate">{notice.title}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-[10px] text-gray-500 font-bold">{notice.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid Layout for Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* 1. Pending Actions / Updates */}
                {data.pendingActions && data.pendingActions.length > 0 && (
                    <div className="widget-card">
                        <div className="card-header !justify-start gap-2">
                            <h3 className="card-title">Pending Actions</h3>
                            <AlertCircle className="text-yellow-600" size={18} />
                        </div>
                        <div className="p-4">
                            <PendingActions actions={data.pendingActions} />
                        </div>
                    </div>
                )}

                {/* 2. Upcoming Class */}
                <div className="widget-card">
                    <div className="card-header">
                        <h3 className="card-title">Upcoming Class</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        {data.upcomingClasses.map((cls, idx) => (
                            <div key={idx} className="flex items-center gap-3 bg-gray-50 p-2 rounded border border-gray-100">
                                <div className="shrink-0">
                                    <img src={`https://ui-avatars.com/api/?name=${cls.teacherName}&background=random`} className="w-10 h-10 rounded-full" alt="Teacher" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-gray-700">{cls.teacherName}</p>
                                    <p className="text-xs text-gray-500">{cls.subject}</p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-xs font-bold text-gray-600">Room No: {cls.roomNo}</p>
                                    <p className="text-[10px] text-gray-500">{cls.time}</p>
                                </div>
                            </div>
                        ))}
                        {data.upcomingClasses.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No classes today.</p>}
                    </div>
                </div>

                {/* 3. Homework */}
                <div className="widget-card">
                    <div className="card-header">
                        <h3 className="card-title">Homework</h3>
                    </div>
                    <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto custom-scrollbar">
                        {data.homework.map((hw, idx) => (
                            <div key={idx} className="space-y-1 border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                                <div className="flex justify-between">
                                    <p className="text-sm text-gray-600 font-medium">{hw.subject}</p>
                                    <span className={`text-[10px] px-2 py-0.5 rounded text-white ${hw.status === 'Submitted' ? 'bg-yellow-500' : 'bg-red-500'}`}>
                                        {hw.status}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500">Date: {hw.dueDate}</p>
                            </div>
                        ))}
                        {data.homework.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No homework pending.</p>}
                    </div>
                </div>

                {/* 4. Subject Progress */}
                <div className="widget-card">
                    <div className="card-header">
                        <h3 className="card-title">Subject Progress</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2">
                            <span>Subject</span>
                            <span>Progress</span>
                        </div>
                        {data.subjects.map((sub, idx) => (
                            <div key={idx} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">{sub.subject}</span>
                                    <span className="font-bold text-gray-700">{sub.progress}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 rounded-full"
                                        style={{ width: `${sub.progress}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 5. Library Book Issue List */}
                <div className="widget-card lg:col-span-1">
                    <div className="card-header">
                        <h3 className="card-title">Library Book Issue List</h3>
                    </div>
                    <div className="p-4">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="text-gray-500 border-b border-gray-200">
                                    <th className="py-2">Book No.</th>
                                    <th className="py-2">Title</th>
                                    <th className="py-2">Issue Date</th>
                                    <th className="py-2">Due Return</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.libraryBooks.map((book, idx) => (
                                    <tr key={idx} className="border-b border-gray-100 text-gray-600">
                                        <td className="py-2">{book.bookNo}</td>
                                        <td className="py-2 font-medium">{book.title}</td>
                                        <td className="py-2">{book.issueDate}</td>
                                        <td className="py-2">{book.dueReturn}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {data.libraryBooks.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No books issued.</p>}
                    </div>
                </div>

                {/* 6. Teacher List */}
                <div className="widget-card">
                    <div className="card-header">
                        <h3 className="card-title">Teacher List</h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {data.teachers.map((teacher, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <img src={`https://ui-avatars.com/api/?name=${teacher.name}&background=random`} className="w-10 h-10 rounded-full" alt="Teacher" />
                                <div>
                                    <p className="text-xs font-bold text-gray-700">{teacher.name}</p>
                                    <span className="text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded">Class Teacher</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div >
    );
};

export default StudentDashboard;
