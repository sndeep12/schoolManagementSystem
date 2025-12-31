import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardStats from '../components/DashboardStats';
import { EventCalendar } from '../components/dashboard/EventCalendar';
import { Calendar } from 'lucide-react';
import ExamSchedule from '../components/dashboard/ExamSchedule';
import AssignmentList from '../components/dashboard/AssignmentList';
import PerformanceAnalytics from '../components/dashboard/PerformanceAnalytics';
import { useTeacherDashboard } from '../hooks/useTeacherDashboard';

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { teacherData, loading, calendarEvents, isTeacher } = useTeacherDashboard();
    const [leaveWidgetTab, setLeaveWidgetTab] = useState<'calendar' | 'list'>('calendar');

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
    }

    const handleApplyLeave = () => {
        navigate('/student/leave');
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold text-gray-900">
                    {isTeacher ? 'Teacher Dashboard' : 'Dashboard'}
                </h1>
            </div>

            <DashboardStats />

            {/* Teacher Specific Widgets */}
            {isTeacher && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    <ExamSchedule exams={teacherData?.upcomingExams} />

                    <AssignmentList assignments={teacherData?.assignments} />

                    {/* Holidays / Leave Plan - Tabbed Widget */}
                    <div className="glass-panel p-6 rounded-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-green-500" />
                                Holidays & Leaves
                            </h3>
                            {/* Simple Tabs */}
                            <div className="flex bg-gray-100/50 rounded-lg p-0.5">
                                <button
                                    onClick={() => setLeaveWidgetTab('calendar')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${leaveWidgetTab === 'calendar' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Calendar
                                </button>
                                <button
                                    onClick={() => setLeaveWidgetTab('list')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${leaveWidgetTab === 'list' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    List
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {leaveWidgetTab === 'calendar' ? (
                                <EventCalendar
                                    events={calendarEvents}
                                    enableApplyLeave={true}
                                    onDateClick={handleApplyLeave}
                                />
                            ) : (
                                <>
                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Holidays</div>
                                    {teacherData?.holidays?.map((h: any, i: number) => (
                                        <div key={i} className="flex justify-between text-sm">
                                            <span className="text-gray-700">{h.holidayName}</span>
                                            <span className="text-gray-500">{new Date(h.holidayDate).toLocaleDateString()}</span>
                                        </div>
                                    ))}

                                    <div className="border-t border-dashed border-gray-200 my-2"></div>

                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">My Leaves</div>
                                    {teacherData?.myLeaves?.length > 0 ? teacherData.myLeaves.map((l: any, i: number) => (
                                        <div key={i} className="flex justify-between text-sm">
                                            <span className="text-gray-700">{l.leaveType}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded ${l.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{l.status}</span>
                                        </div>
                                    )) : <p className="text-xs text-gray-500">No leave history.</p>}
                                </>
                            )}
                        </div>
                    </div>

                    <PerformanceAnalytics data={teacherData?.analytics} />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
