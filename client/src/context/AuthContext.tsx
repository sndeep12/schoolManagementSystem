import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    userId: number;
    firstName: string;
    role: string;
    email: string;
    [key: string]: any;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loginWithPassword: (username: string, password: string) => Promise<User | null>;
    loginWithOtp: (mobileNumber: string, otp: string) => Promise<User | null>;
    initiateOtp: (mobileNumber: string) => Promise<string>; // Returns DevOTP for demo
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setToken(storedToken);
            const decoded = parseJwt(storedToken);
            setUser(mapClaimsToUser(decoded));
        }
        setIsLoading(false);
    }, []);

    const loginWithPassword = async (username: string, password: string): Promise<User | null> => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/Auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ Username: username, Password: password })
            });

            if (!response.ok) {
                const err = await response.text();
                console.error("Login Failed:", response.status, err);
                throw new Error(err || 'Login failed');
            }

            const data = await response.json();
            return handleLoginSuccess(data.token);
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const initiateOtp = async (mobileNumber: string): Promise<string> => {
        const response = await fetch(`${API_URL}/Auth/login/otp/initiate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ MobileNumber: mobileNumber })
        });
        if (!response.ok) {
            const err = await response.text();
            console.error("OTP Failed:", response.status, err);
            throw new Error('Failed to send OTP');
        }
        const data = await response.json();
        return data.devOtp; // DEMO ONLY
    };

    const loginWithOtp = async (mobileNumber: string, otp: string): Promise<User | null> => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/Auth/login/otp/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ MobileNumber: mobileNumber, Otp: otp })
            });

            if (!response.ok) throw new Error('Invalid OTP');

            const data = await response.json();
            return handleLoginSuccess(data.token);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoginSuccess = (newToken: string): User | null => {
        setToken(newToken);
        localStorage.setItem('token', newToken);
        const decoded = parseJwt(newToken);
        const userObj = mapClaimsToUser(decoded);
        setUser(userObj);
        return userObj;
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, token, loginWithPassword, loginWithOtp, initiateOtp, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Helpers
function parseJwt(token: string) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

function mapClaimsToUser(claims: any): User | null {
    if (!claims) return null;
    return {
        userId: parseInt(claims.nameid || claims.sub),
        firstName: claims.unique_name || claims.name,
        role: claims.role, // "Student", "Teacher", "Parent"
        email: claims.email
    };
}
