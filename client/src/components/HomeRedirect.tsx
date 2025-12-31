import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomeRedirect: React.FC = () => {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Role-based redirection logic
    switch (user.role) {
        case 'Student':
        case 'Parent':
            return <Navigate to="/student" replace />;
        case 'Principal':
            return <Navigate to="/principal" replace />;
        case 'Admin':
        case 'SuperAdmin':
        case 'Teacher':
            // These roles stay on the main dashboard (Layout's index)
            // But we need to make sure they're not redirected in a loop
            // Since this component is intended to be used at the root index
            return null; // Return null to let the parent handle it or render a default view
        default:
            return <Navigate to="/student" replace />;
    }
};

export default HomeRedirect;
