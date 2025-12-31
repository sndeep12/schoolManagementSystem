import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface StudentContext {
    studentId: number | null;
    classId: number | null;
    isLoading: boolean;
    error: any;
    studentName: string | null;
}

export const useCurrentStudent = (): StudentContext => {
    const [searchParams] = useSearchParams();
    const sid = searchParams.get('sid');
    const [context, setContext] = useState<StudentContext>({
        studentId: sid ? parseInt(sid) : null,
        classId: null,
        isLoading: true,
        error: null,
        studentName: null
    });

    useEffect(() => {
        const fetchStudentContext = async () => {
            try {
                setContext(prev => ({ ...prev, isLoading: true }));
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';
                const token = localStorage.getItem('token');

                let url = `${API_URL}/Students/me`;
                if (sid) {
                    url += `?studentId=${sid}`;
                }

                const response = await fetch(url, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    const studentDetails = data.details || data.Details;
                    setContext({
                        studentId: studentDetails.studentId || studentDetails.StudentId,
                        classId: studentDetails.classId || studentDetails.ClassId,
                        studentName: studentDetails.name || studentDetails.Name,
                        isLoading: false,
                        error: null
                    });
                } else {
                    const errText = await response.text();
                    throw new Error(errText || 'Failed to fetch student context');
                }
            } catch (err: any) {
                console.error("useCurrentStudent error:", err);
                setContext(prev => ({ ...prev, isLoading: false, error: err }));
            }
        };

        fetchStudentContext();
    }, [sid]);

    return context;
};
