import React from 'react';
import { Loader2 } from 'lucide-react';

interface AttendanceCalendarProps {
    selectedYear: number;
    selectedMonth: number;
    attendanceData: Record<string, any>;
    sessions: any[];
    timetable: any[];
    isLoading: boolean;
    today: Date;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
    selectedYear,
    selectedMonth,
    attendanceData,
    sessions,
    timetable,
    isLoading,
    today
}) => {
    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="border-b border-gray-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-gray-800">Monthly Calendar</h3>
            </div>

            <div className="p-4 relative">
                {/* Loading Overlay */}
                {isLoading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                            <p className="text-sm text-gray-600 font-medium">Loading attendance data...</p>
                        </div>
                    </div>
                )}

                {/* Calendar Grid Header */}
                <div className="grid grid-cols-7 mb-2">
                    {WEEKDAYS.map(day => (
                        <div key={day} className="text-center text-xs font-semibold text-gray-400 uppercase py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid Body */}
                <div className="grid grid-cols-7 gap-2">
                    {/* Blank days for start of month */}
                    {Array.from({ length: new Date(selectedYear, selectedMonth, 1).getDay() }).map((_, i) => (
                        <div key={`blank-${i}`} className="h-24 bg-gray-50/50 rounded-lg"></div>
                    ))}

                    {/* Days of the month */}
                    {Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }).map((_, i) => {
                        const day = i + 1;
                        const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const record = attendanceData[dateStr];
                        const isHoliday = record?.status === 'Holiday';
                        const isWeekend = new Date(selectedYear, selectedMonth, day).getDay() === 0;
                        const isToday = today.getDate() === day && today.getMonth() === selectedMonth && today.getFullYear() === selectedYear;

                        return (
                            <DayCell
                                key={day}
                                day={day}
                                record={record}
                                isHoliday={isHoliday}
                                isWeekend={isWeekend}
                                isToday={isToday}
                                sessions={sessions}
                                timetable={timetable}
                                date={new Date(selectedYear, selectedMonth, day)}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

interface DayCellProps {
    day: number;
    record: any;
    isHoliday: boolean;
    isWeekend: boolean;
    isToday: boolean;
    sessions: any[];
    timetable: any[];
    date: Date;
}

const DayCell: React.FC<DayCellProps> = ({ day, record, isHoliday, isWeekend, isToday, sessions, timetable, date }) => {
    const cellClass = `h-24 rounded-lg border p-2 flex flex-col justify-between transition-all hover:shadow-md ${isToday ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-200' :
        isHoliday || isWeekend ? 'bg-gray-50 border-gray-100' : 'bg-white border-gray-200'
        }`;

    return (
        <div className={cellClass}>
            <div className="flex justify-between items-start">
                <span className={`text-sm font-semibold ${isToday ? 'text-blue-600' :
                    isHoliday || isWeekend ? 'text-red-400' : 'text-gray-700'
                    }`}>{day}</span>
                {isHoliday && <span className="text-[10px] font-medium text-red-400 bg-red-50 px-1 rounded">HOL</span>}
                {isToday && <span className="text-[10px] font-medium text-blue-600 bg-blue-100 px-1 rounded">TODAY</span>}
            </div>

            <div className="flex justify-center gap-1 mt-1 flex-wrap">
                {!isHoliday && !isWeekend ? (
                    sessions.length > 0 ? (
                        sessions.map((session) => {
                            // Find subject from timetable for this day and session
                            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                            const dayOfWeekString = days[date.getDay()];
                            const timetableEntry = timetable.find(t => t.sessionId === session.sessionId && t.dayOfWeek === dayOfWeekString);
                            const subjectName = timetableEntry?.subjectName || session.sessionName;

                            return (
                                <SessionBubble
                                    key={session.sessionId}
                                    session={session}
                                    subjectName={subjectName}
                                    status={record?.sessions?.[session.sessionId]}
                                />
                            );
                        })
                    ) : (
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm bg-gray-200 text-gray-400">
                            -
                        </div>
                    )
                ) : (
                    <div className="text-xs text-gray-300 font-medium mt-2">--</div>
                )}
            </div>
        </div>
    );
};

interface SessionBubbleProps {
    session: any;
    subjectName: string;
    status?: string;
}

const SessionBubble: React.FC<SessionBubbleProps> = ({ session, subjectName, status }) => {
    const initial = subjectName.substring(0, 2).toUpperCase();
    const colorClass = status === 'Present' ? 'bg-teal-600' :
        status === 'Absent' ? 'bg-red-500' : 'bg-gray-200 text-gray-400';

    return (
        <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold text-white shadow-sm transition-all hover:scale-110 cursor-default ${colorClass}`}
            title={`${subjectName} (${session.sessionName})${session.startTime ? ` - ${session.startTime.substring(0, 5)}` : ''}`}
        >
            {initial}
        </div>
    );
};
