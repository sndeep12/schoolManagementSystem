import React, { createContext, useContext, useState, useEffect } from 'react';

interface SchoolConfig {
    schoolId: number;
    name: string;
    logoUrl: string;
    themeColor: string;
    attendanceMode: 'Daily' | 'Session' | 'Period';
}

interface SchoolContextType {
    config: SchoolConfig;
    updateConfig: (newConfig: Partial<SchoolConfig>) => void;
}

const defaultConfig: SchoolConfig = {
    schoolId: 1,
    name: 'Birla Open Minds International School',
    logoUrl: 'https://via.placeholder.com/150x80?text=Birla+Open+Minds', // Placeholder until we have a real one or fetch from DB
    themeColor: '#b91c1c', // red-700
    attendanceMode: 'Session', // Default to Session for demo
};


const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [config, setConfig] = useState<SchoolConfig>(defaultConfig);

    // TODO: Fetch from API
    useEffect(() => {
        // Mock fetch
        // fetch('/api/school/config').then(...)
    }, []);

    const updateConfig = (newConfig: Partial<SchoolConfig>) => {
        setConfig(prev => ({ ...prev, ...newConfig }));
    };

    return (
        <SchoolContext.Provider value={{ config, updateConfig }}>
            {children}
        </SchoolContext.Provider>
    );
};

export const useSchool = () => {
    const context = useContext(SchoolContext);
    if (context === undefined) {
        throw new Error('useSchool must be used within a SchoolProvider');
    }
    return context;
};
