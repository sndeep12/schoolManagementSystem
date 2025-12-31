import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

export interface CalendarEvent {
    date: string; // YYYY-MM-DD
    type: 'holiday' | 'leave';
    title: string;
}

interface EventCalendarProps {
    events: CalendarEvent[];
    onDateClick?: (date: Date) => void;
    enableApplyLeave?: boolean;
}

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export const EventCalendar: React.FC<EventCalendarProps> = ({ events, onDateClick, enableApplyLeave }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        return new Date(year, month, 1).getDay();
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCurrentDate(new Date(currentDate.getFullYear(), parseInt(e.target.value), 1));
    };

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCurrentDate(new Date(parseInt(e.target.value), currentDate.getMonth(), 1));
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const today = new Date();

    const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const years = [today.getFullYear(), today.getFullYear() + 1]; // Current Fiscal Year range

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    {/* Month Dropdown */}
                    <select
                        value={month}
                        onChange={handleMonthChange}
                        className="text-sm font-semibold text-gray-800 border-none bg-transparent focus:ring-0 cursor-pointer"
                    >
                        {MONTH_NAMES.map((m, i) => (
                            <option key={m} value={i}>{m}</option>
                        ))}
                    </select>

                    {/* Year Dropdown */}
                    <select
                        value={year}
                        onChange={handleYearChange}
                        className="text-sm font-semibold text-gray-800 border-none bg-transparent focus:ring-0 cursor-pointer"
                    >
                        {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-2">
                    {enableApplyLeave && (
                        <button
                            onClick={() => onDateClick && onDateClick(new Date())}
                            className="p-1 px-2 bg-blue-50 text-blue-600 text-xs font-medium rounded hover:bg-blue-100 flex items-center gap-1"
                        >
                            <Plus className="w-3 h-3" /> Apply
                        </button>
                    )}
                    <div className="flex gap-1">
                        <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full text-gray-600">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full text-gray-600">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-1">
                {/* Weekday Headers */}
                {WEEKDAYS.map(day => (
                    <div key={day} className="text-center text-xs font-medium text-gray-400 py-1">
                        {day}
                    </div>
                ))}

                {/* Empty Cells */}
                {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-8 md:h-10" />
                ))}

                {/* Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayEvents = events.filter(e => e.date.startsWith(dateStr));

                    const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
                    const dateObj = new Date(year, month, day);

                    const hasHoliday = dayEvents.some(e => e.type === 'holiday');
                    const hasLeave = dayEvents.some(e => e.type === 'leave');

                    let bgClass = 'hover:bg-gray-50';
                    let textClass = 'text-gray-700';
                    let cursorClass = onDateClick ? 'cursor-pointer' : 'cursor-default';

                    if (hasHoliday) {
                        bgClass = 'bg-orange-100 hover:bg-orange-200 border-orange-200';
                        textClass = 'text-orange-700 font-bold';
                    } else if (hasLeave) {
                        bgClass = 'bg-blue-100 hover:bg-blue-200 border-blue-200';
                        textClass = 'text-blue-700 font-bold';
                    } else if (isToday) {
                        bgClass = 'bg-gray-100 font-bold';
                    }

                    return (
                        <div
                            key={day}
                            onClick={() => onDateClick && onDateClick(dateObj)}
                            className={`h-8 md:h-10 rounded-lg flex items-center justify-center text-sm transition-colors border border-transparent ${bgClass} ${textClass} ${cursorClass} relative group`}
                        >
                            {day}
                            {/* Tooltip */}
                            {dayEvents.length > 0 && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-32 bg-gray-900 text-white text-xs rounded p-2 z-10 shadow-lg pointer-events-none">
                                    {dayEvents.map((e, idx) => (
                                        <div key={idx} className="mb-0.5 last:mb-0">
                                            {e.type === 'holiday' ? '🎉' : '🏝️'} {e.title}
                                        </div>
                                    ))}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100 text-xs">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-orange-100 border border-orange-200"></div>
                    <span className="text-gray-600">Holiday</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-blue-100 border border-blue-200"></div>
                    <span className="text-gray-600">Leave</span>
                </div>
            </div>
        </div>
    );
};
