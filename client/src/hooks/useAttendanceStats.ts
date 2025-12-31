import { useMemo } from 'react';

interface UseAttendanceStatsProps {
    selectedMonth: number;
    selectedYear: number;
    subjects: string[];
    attendanceData: Record<string, any>;
    timetable: any[];
}

export const useAttendanceStats = ({
    selectedMonth,
    selectedYear,
    subjects,
    attendanceData,
    timetable
}: UseAttendanceStatsProps) => {
    const stats = useMemo(() => {
        const result: Record<string, { total: number; present: number; absent: number }> = {};

        // Initialize stats for all subjects
        subjects.forEach(subject => {
            result[subject] = { total: 0, present: 0, absent: 0 };
        });

        const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        // 1. Calculate Theoretical Totals from Timetable
        for (let day = 1; day <= daysInMonth; day++) {
            const monthStr = String(selectedMonth + 1).padStart(2, '0');
            const dayStr = String(day).padStart(2, '0');
            const dateStr = `${selectedYear}-${monthStr}-${dayStr}`;
            const dateObj = new Date(selectedYear, selectedMonth, day);
            const dayName = daysOfWeek[dateObj.getDay()];

            // Skip if it's a holiday in attendance data
            if (attendanceData[dateStr]?.status === 'Holiday') continue;

            // Find sessions in timetable for this day of week
            const daySessions = timetable.filter(t => t.dayOfWeek === dayName);
            daySessions.forEach(session => {
                if (result[session.subjectName]) {
                    result[session.subjectName].total++;
                }
            });
        }

        // 2. Aggregate Actual Attendance from Data
        Object.entries(attendanceData).forEach(([dateStr, record]: [string, any]) => {
            if (record.status === 'Holiday') return;

            const dateObj = new Date(dateStr);
            const dayName = daysOfWeek[dateObj.getDay()];

            Object.entries(record.sessions || {}).forEach(([sessionId, status]: [string, any]) => {
                const timetableEntry = timetable.find(t => t.sessionId === Number(sessionId) && t.dayOfWeek === dayName);
                const subjectName = timetableEntry?.subjectName;

                if (subjectName && result[subjectName]) {
                    if (status === 'Present') result[subjectName].present++;
                    else if (status === 'Absent') result[subjectName].absent++;
                }
            });
        });

        return result;
    }, [selectedMonth, selectedYear, subjects, attendanceData, timetable]);

    return stats;
};
