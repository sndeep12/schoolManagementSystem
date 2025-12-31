import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Filter, Calendar, BookOpen, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { useAttendanceStats } from '../hooks/useAttendanceStats';

interface AttendanceFiltersProps {
    selectedMonth: number;
    selectedYear: number;
    selectedSubject: string;
    subjects: string[];
    attendanceData: Record<string, any>;
    timetable: any[];
    admissionDate?: string;
    onMonthChange: (month: number) => void;
    onYearChange: (year: number) => void;
    onSubjectChange: (subject: string) => void;
    isLoading: boolean;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AttendanceFilters: React.FC<AttendanceFiltersProps> = ({
    selectedMonth,
    selectedYear,
    selectedSubject,
    subjects,
    attendanceData,
    timetable,
    onMonthChange,
    onYearChange,
    onSubjectChange,
    isLoading,
    admissionDate
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const currentYear = new Date().getFullYear();
    const startYear = admissionDate ? new Date(admissionDate).getFullYear() : currentYear - 5;
    const yearRange = Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i);

    const allStats = useAttendanceStats({
        selectedMonth,
        selectedYear,
        subjects,
        attendanceData,
        timetable
    });

    // Prepare data for Recharts
    const chartData = selectedSubject === 'All'
        ? subjects.map(subject => ({
            name: subject,
            total: allStats[subject].total,
            present: allStats[subject].present,
            absent: allStats[subject].absent
        }))
        : [
            { name: 'Total Available', value: allStats[selectedSubject]?.total || 0, color: '#64748b' }, // slate-500
            { name: 'Total Present', value: allStats[selectedSubject]?.present || 0, color: '#10b981' },   // emerald-500
            { name: 'Total Absent', value: allStats[selectedSubject]?.absent || 0, color: '#ef4444' }     // red-500
        ];

    const totalRecords = selectedSubject === 'All'
        ? subjects.reduce((acc, s) => acc + allStats[s].total, 0)
        : allStats[selectedSubject]?.total || 0;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-hidden">
            {/* Header / Toggle */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <Filter className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                        <h3 className="text-sm font-semibold text-gray-800">Attendance Filters & Analytics</h3>
                        <p className="text-xs text-gray-500">View available sessions vs attendance breakdown</p>
                    </div>
                </div>
                {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>

            {/* Collapsible Content */}
            {isOpen && (
                <div className="px-6 py-6 border-t border-gray-100 bg-gray-50/50">
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Filters Column */}
                        <div className="w-full lg:w-1/3 space-y-6">
                            {/* Subject Filter */}
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    <BookOpen className="w-3 h-3" />
                                    Subject
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedSubject}
                                        onChange={(e) => onSubjectChange(e.target.value)}
                                        disabled={isLoading}
                                        className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50 transition-all shadow-sm"
                                    >
                                        <option value="All">All Subjects</option>
                                        {subjects.map(subject => (
                                            <option key={subject} value={subject}>{subject}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Month Filter */}
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        <Calendar className="w-3 h-3" />
                                        Month
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedMonth}
                                            onChange={(e) => onMonthChange(Number(e.target.value))}
                                            disabled={isLoading}
                                            className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50 transition-all shadow-sm"
                                        >
                                            {MONTHS.map((month, index) => (
                                                <option key={month} value={index}>{month}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Year Filter */}
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        <Calendar className="w-3 h-3" />
                                        Year
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedYear}
                                            onChange={(e) => onYearChange(Number(e.target.value))}
                                            disabled={isLoading}
                                            className="w-full appearance-none bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50 transition-all shadow-sm"
                                        >
                                            {yearRange.map(year => (
                                                <option key={year} value={year}>{year}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Summary Stats for Single Subject */}
                            {selectedSubject !== 'All' && (
                                <div className="pt-4 border-t border-gray-200">
                                    <div className="text-xs font-semibold text-gray-400 mb-3 flex items-center gap-2 uppercase tracking-wider">
                                        <BarChart3 className="w-3 h-3" />
                                        {selectedSubject} Stats
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        {chartData.map((stat: any) => (
                                            <div key={stat.name} className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm text-center">
                                                <div className="text-[10px] text-gray-500 uppercase font-bold">{stat.name.split(' ')[1]}</div>
                                                <div className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Chart Column */}
                        <div className="w-full lg:w-2/3">
                            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-full flex flex-col min-h-[350px]">
                                <h4 className="text-sm font-semibold text-gray-700 mb-6 flex justify-between items-center">
                                    <span>{selectedSubject === 'All' ? 'Subject-wise Attendance Comparison' : `${selectedSubject} Availability vs Attendance`}</span>
                                    <span className="text-xs text-gray-400 font-normal">Total Monthly Sessions: {totalRecords}</span>
                                </h4>

                                {totalRecords > 0 ? (
                                    <div className="flex-1 w-full h-[250px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                                <XAxis
                                                    dataKey="name"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#9ca3af', fontSize: 10 }}
                                                    interval={0}
                                                    angle={selectedSubject === 'All' ? -45 : 0}
                                                    textAnchor={selectedSubject === 'All' ? 'end' : 'middle'}
                                                    height={selectedSubject === 'All' ? 70 : 30}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f9fafb' }}
                                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                />
                                                <Legend wrapperStyle={{ paddingTop: '20px' }} />

                                                {selectedSubject === 'All' ? (
                                                    <>
                                                        <Bar dataKey="total" name="Total Available" fill="#64748b" radius={[4, 4, 0, 0]} />
                                                        <Bar dataKey="present" name="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                                                        <Bar dataKey="absent" name="Absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                                    </>
                                                ) : (
                                                    <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
                                                        {chartData.map((entry: any, index: number) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Bar>
                                                )}
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2">
                                        <BarChart3 className="w-12 h-12 opacity-20" />
                                        <p className="text-sm">No sessions scheduled for this period.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
