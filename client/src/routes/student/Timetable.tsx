import React, { useState, useEffect, useMemo } from 'react';
import { User, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';
import { apiClient } from '../../services/apiClient';

interface TimetableEntry {
    timetableId: number;
    subjectId: number;
    subjectName: string;
    teacherName: string;
    dayOfWeek: string | number;
    sessionId: number;
    sessionName: string;
    startTime: string;
    endTime: string;
}

const Timetable: React.FC = () => {
    const { studentId, classId, isLoading: contextLoading } = useCurrentStudent();
    const [activeTab, setActiveTab] = useState<'subjects' | 'timetable'>('timetable');
    const [sessions, setSessions] = useState<any[]>([]);
    const [timetableData, setTimetableData] = useState<TimetableEntry[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

    // Fetch Timetable when classId or studentId changes
    useEffect(() => {
        if (contextLoading) return;
        if (!classId && !studentId) return;

        const fetchTimetableData = async () => {
            setIsLoading(true);
            try {
                const urlParams = `?studentId=${studentId || ''}${classId ? `&classId=${classId}` : ''}`;
                console.log(`[Timetable] Fetching data with: ${urlParams}`);

                const [sessionsRes, timetableRes] = await Promise.all([
                    apiClient.get<any[]>(`/sessions${urlParams}`),
                    apiClient.get<TimetableEntry[]>(`/timetables${urlParams}`)
                ]);

                console.log(`[Timetable] Fetched ${sessionsRes.length} sessions and ${timetableRes.length} timetable entries.`);
                setSessions(sessionsRes.sort((a: any, b: any) => a.sessionOrder - b.sessionOrder));
                setTimetableData(timetableRes);
            } catch (error) {
                console.error("Failed to fetch timetable data", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTimetableData();
    }, [studentId, classId, contextLoading]);

    // Derive unique subjects for the current class
    const derivedSubjects = useMemo(() => {
        const subjectsMap = new Map<number, { id: number, name: string, teachers: Set<string> }>();

        timetableData.forEach(entry => {
            if (!subjectsMap.has(entry.subjectId)) {
                subjectsMap.set(entry.subjectId, {
                    id: entry.subjectId,
                    name: entry.subjectName,
                    teachers: new Set([entry.teacherName])
                });
            } else {
                subjectsMap.get(entry.subjectId)?.teachers.add(entry.teacherName);
            }
        });

        return Array.from(subjectsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [timetableData]);

    const getSubjectColor = (subjectName: string) => {
        const name = subjectName.toLowerCase();
        if (name.includes('english')) return 'border-blue-500 bg-blue-50/30';
        if (name.includes('math')) return 'border-emerald-500 bg-emerald-50/30';
        if (name.includes('science')) return 'border-purple-500 bg-purple-50/30';
        if (name.includes('social') || name.includes('history') || name.includes('geography')) return 'border-amber-500 bg-amber-50/30';
        if (name.includes('hindi')) return 'border-rose-500 bg-rose-50/30';
        if (name.includes('ict') || name.includes('computer')) return 'border-indigo-500 bg-indigo-50/30';
        if (name.includes('drawing') || name.includes('art')) return 'border-pink-500 bg-pink-50/30';
        return 'border-gray-400 bg-gray-50/30';
    };

    if (contextLoading || (isLoading && sessions.length === 0)) {
        return (
            <div className="p-6 flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header Tabs */}
            <div className="flex space-x-4 mb-6 pt-2">
                <button
                    onClick={() => setActiveTab('subjects')}
                    className={`flex items-center space-x-2 font-medium px-4 py-2 rounded-t-lg shadow-sm border-t border-x border-gray-200 transition-colors ${activeTab === 'subjects' ? 'bg-white text-blue-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                >
                    <BookOpen className="w-4 h-4" />
                    <span>Subjects</span>
                </button>
                <button
                    onClick={() => setActiveTab('timetable')}
                    className={`flex items-center space-x-2 font-medium px-6 py-2 rounded-t-lg shadow-sm border-t border-x border-gray-200 transition-colors ${activeTab === 'timetable' ? 'bg-white text-blue-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                >
                    <Clock className="w-4 h-4" />
                    <span>Timetable</span>
                </button>
            </div>

            {/* Content Area */}
            {activeTab === 'timetable' ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    )}

                    <div className="min-w-[1000px]">
                        {/* Days Header */}
                        <div className="grid grid-cols-[150px_1fr_1fr_1fr_1fr_1fr] border-b border-gray-200 bg-gray-50/50">
                            <div className="p-4 border-r border-gray-200 flex flex-col items-center justify-center text-gray-400">
                                <Clock className="w-6 h-6" />
                            </div>
                            {days.map((day) => (
                                <div key={day} className={`p-4 font-semibold text-gray-700 border-r border-gray-200 tracking-wide`}>
                                    {day.toUpperCase()}
                                </div>
                            ))}
                        </div>

                        {/* Periods Rows */}
                        {sessions.length > 0 ? (
                            sessions.map((session) => (
                                <div key={session.sessionId} className="grid grid-cols-[150px_1fr_1fr_1fr_1fr_1fr] border-b border-gray-100">
                                    {/* Time Column */}
                                    <div className="p-4 border-r border-gray-100 flex flex-col justify-center bg-gray-50/30">
                                        <span className="text-blue-600 font-bold text-xs uppercase tracking-tighter">{session.sessionName}</span>
                                        <span className="text-[10px] text-gray-500 flex items-center gap-1 mt-1 font-medium">
                                            <Clock className="w-3 h-3 text-gray-400" />
                                            {session.startTime && session.endTime ?
                                                `${session.startTime.substring(0, 5)} - ${session.endTime.substring(0, 5)}` :
                                                'N/A'}
                                        </span>
                                    </div>

                                    {/* Days Columns */}
                                    {days.map((day) => {
                                        const entry = timetableData.find(t => t.sessionId === session.sessionId && (t.dayOfWeek === day || t.dayOfWeek === days.indexOf(day) + 1));
                                        if (!entry) return <div key={day} className="border-r border-gray-50 bg-gray-50/20"></div>;

                                        const colorClass = getSubjectColor(entry.subjectName);

                                        return (
                                            <div key={day} className="p-2 border-r border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                <div className={`h-full p-3 rounded-lg border-l-4 shadow-sm flex items-start gap-3 ${colorClass}`}>
                                                    <div className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center flex-shrink-0">
                                                        <User className="w-4 h-4 text-gray-400" />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-[11px] text-gray-900 leading-tight uppercase tracking-tight">{entry.subjectName}</div>
                                                        {entry.teacherName && (
                                                            <div className="text-[10px] text-gray-500 mt-0.5 uppercase font-medium">{entry.teacherName}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))
                        ) : (
                            <div className="p-12 flex flex-col items-center justify-center text-gray-500 italic">
                                <AlertCircle className="w-8 h-8 mb-2 opacity-20" />
                                <p>No timetable sessions found for this class.</p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
                        <h3 className="text-gray-800 font-bold text-sm uppercase tracking-wider">Class Subjects</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-800 text-white">
                                <tr>
                                    <th className="px-6 py-3 font-semibold uppercase text-xs tracking-widest">Subject Name</th>
                                    <th className="px-6 py-3 font-semibold uppercase text-xs tracking-widest">Assigned Teachers</th>
                                    <th className="px-6 py-3 font-semibold uppercase text-xs tracking-widest text-center">Type</th>
                                    <th className="px-6 py-3 font-semibold uppercase text-xs tracking-widest text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {derivedSubjects.length > 0 ? (
                                    derivedSubjects.map((subject) => (
                                        <tr key={subject.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-gray-900 uppercase tracking-tight">{subject.name}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {Array.from(subject.teachers).map((teacher, i) => (
                                                        <span key={i} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded font-medium truncate max-w-[150px]">
                                                            {teacher}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="text-[10px] font-bold uppercase py-1 px-2 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                                                    Theory
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-[10px] font-bold uppercase py-1 px-2 rounded-full bg-green-50 text-green-600 border border-green-100">
                                                    Allocated
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">
                                            No subject data available for this class.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Timetable;
