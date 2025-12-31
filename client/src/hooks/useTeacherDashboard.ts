import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { CalendarEvent } from '../components/dashboard/EventCalendar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

export const useTeacherDashboard = () => {
    const { user, token } = useAuth();
    const [teacherData, setTeacherData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user?.role === 'Teacher') {
            fetchTeacherData();
        }
    }, [user]);

    const fetchTeacherData = async () => {
        setLoading(true);
        try {
            // TODO: Use a centralized service like dashboardService instead of direct fetch
            const response = await fetch(`${API_URL}/TeacherDashboard/overview`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setTeacherData(data);
            }
        } catch (error) {
            console.error("Error fetching teacher dashboard", error);
        } finally {
            setLoading(false);
        }
    };

    const calendarEvents: CalendarEvent[] = [];
    if (teacherData?.holidays) {
        calendarEvents.push(...teacherData.holidays.map((h: any) => ({
            date: new Date(h.holidayDate).toISOString().split('T')[0],
            type: 'holiday',
            title: h.holidayName
        })));
    }
    if (teacherData?.myLeaves) {
        calendarEvents.push(...teacherData.myLeaves.map((l: any) => ({
            date: new Date(l.fromDate).toISOString().split('T')[0],
            type: 'leave',
            title: `${l.leaveType} (${l.status})`
        })));
    }

    return {
        teacherData,
        loading,
        calendarEvents,
        isTeacher: user?.role === 'Teacher',
        role: user?.role
    };
};
