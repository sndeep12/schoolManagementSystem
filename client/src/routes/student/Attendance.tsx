import React, { useState, useEffect } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { AttendanceStats } from '../../components/AttendanceStats';
import { AttendanceFilters } from '../../components/AttendanceFilters';
import { AttendanceCalendar } from '../../components/AttendanceCalendar';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';

const Attendance: React.FC = () => {
    const { config } = useSchool();
    const { studentId, classId, isLoading: contextLoading } = useCurrentStudent();

    // Get current date for defaults
    const today = new Date();
    const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
    const [selectedYear, setSelectedYear] = useState(today.getFullYear());
    const [selectedSubject, setSelectedSubject] = useState('All');
    const [isLoading, setIsLoading] = useState(false);

    const [attendanceStats, setAttendanceStats] = useState({
        overallPercentage: 0,
        totalWorkingDays: 0,
        totalPresent: 0,
        totalAbsent: 0,
        totalLate: 0
    });
    const [attendanceData, setAttendanceData] = useState<Record<string, any>>({});
    const [sessions, setSessions] = useState<any[]>([]);
    const [timetable, setTimetable] = useState<any[]>([]);
    const [admissionDate, setAdmissionDate] = useState<string | undefined>(undefined);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    // Fetch sessions, timetable and student profile on mount
    useEffect(() => {
        if (contextLoading || !studentId || !classId) return;

        const fetchStudentProfile = async () => {
            try {
                const url = `${API_URL}/students/me?studentId=${studentId}`;
                const response = await fetch(url, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAdmissionDate(data.details.admissionDate);
                }
            } catch (error) {
                console.error("Failed to fetch student profile", error);
            }
        };

        const fetchSessions = async () => {
            try {
                const response = await fetch(`${API_URL}/sessions?classId=${classId}&studentId=${studentId}`);
                if (response.ok) {
                    const data = await response.json();
                    setSessions(data);
                }
            } catch (error) {
                console.error("Failed to fetch sessions", error);
            }
        };

        const fetchTimetable = async () => {
            try {
                const response = await fetch(`${API_URL}/timetables?classId=${classId}&studentId=${studentId}`);
                if (response.ok) {
                    const data = await response.json();
                    console.log("Timetable Data:", data);
                    setTimetable(data);
                }
            } catch (error) {
                console.error("Failed to fetch timetable", error);
            }
        };

        fetchStudentProfile();
        fetchSessions();
        fetchTimetable();
    }, [studentId, classId, contextLoading]);

    // Fetch attendance stats when month/year changes
    useEffect(() => {
        if (contextLoading || !studentId || !classId) return;

        const fetchStats = async () => {
            try {
                const startDate = new Date(selectedYear, selectedMonth, 1).toISOString().split('T')[0];
                const endDate = new Date(selectedYear, selectedMonth + 1, 0).toISOString().split('T')[0];

                const response = await fetch(`${API_URL}/attendance/stats?studentId=${studentId}&classId=${classId}&startDate=${startDate}&endDate=${endDate}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.ok) {
                    const stats = await response.json();
                    console.log("Attendance Stats:", stats);
                    setAttendanceStats({
                        overallPercentage: stats.attendancePercentage,
                        totalWorkingDays: stats.totalWorkingDays,
                        totalPresent: stats.totalPresent,
                        totalAbsent: stats.totalAbsent,
                        totalLate: stats.totalLate
                    });
                }
            } catch (error) {
                console.error("Failed to fetch attendance stats", error);
            }
        };

        fetchStats();
    }, [selectedMonth, selectedYear]);

    // Fetch attendance data when month/year changes
    useEffect(() => {
        if (contextLoading || !studentId || !classId) return;

        const fetchAttendance = async () => {
            setIsLoading(true);
            try {
                const startDate = new Date(selectedYear, selectedMonth, 1).toISOString().split('T')[0];
                const endDate = new Date(selectedYear, selectedMonth + 1, 0).toISOString().split('T')[0];

                const response = await fetch(`${API_URL}/attendance?classId=${classId}&startDate=${startDate}&endDate=${endDate}&studentId=${studentId}`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    console.log("Raw Attendance Data:", data);

                    const processedData: Record<string, any> = {};

                    data.forEach((record: any) => {
                        if (record.studentId !== studentId) return;

                        const dateStr = record.date.split('T')[0];
                        if (!processedData[dateStr]) {
                            processedData[dateStr] = { status: record.status, sessions: {} };
                        }

                        if (record.sessionId) {
                            processedData[dateStr].sessions[record.sessionId] = record.status;
                        }

                        if (record.status === 'Holiday' || (record.status === 'Absent' && !record.sessionId)) {
                            processedData[dateStr].status = record.status;
                        }
                    });

                    console.log("Processed Attendance Data:", processedData);
                    setAttendanceData(processedData);
                }
            } catch (error) {
                console.error("Failed to fetch attendance", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAttendance();
    }, [selectedMonth, selectedYear, studentId, classId, contextLoading]);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Stats Bar */}
            <AttendanceStats
                themeColor={config.themeColor}
                overallPercentage={attendanceStats.overallPercentage}
                totalWorkingDays={attendanceStats.totalWorkingDays}
                totalPresent={attendanceStats.totalPresent}
                totalAbsent={attendanceStats.totalAbsent}
                totalLate={attendanceStats.totalLate}
            />

            {/* Attendance Filters (Subject, Month, Year, and Chart) */}
            <AttendanceFilters
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                selectedSubject={selectedSubject}
                subjects={Array.from(new Set(timetable.map(t => t.subjectName).filter(Boolean)))}
                attendanceData={attendanceData}
                timetable={timetable}
                admissionDate={admissionDate}
                onMonthChange={setSelectedMonth}
                onYearChange={setSelectedYear}
                onSubjectChange={setSelectedSubject}
                isLoading={isLoading}
            />

            {/* Calendar */}
            <AttendanceCalendar
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                attendanceData={attendanceData}
                sessions={sessions}
                timetable={timetable}
                isLoading={isLoading}
                today={today}
            />
        </div>
    );
};

export default Attendance;
