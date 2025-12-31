import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout: React.FC = () => {
    const [sidebarOpen, setSidebarOpen] = React.useState(false);
    const toggleSidebar = () => setSidebarOpen(prev => !prev);

    return (
        <div className="flex h-screen bg-transparent">
            {/* Pass toggleSidebar to Sidebar for closing actions */}
            <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
            <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
                {/* Pass toggleSidebar to Header for the hamburger menu */}
                <Header toggleSidebar={toggleSidebar} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-6 relative">
                    {/* Mobile Menu Button - Optional, could be in Header */}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
