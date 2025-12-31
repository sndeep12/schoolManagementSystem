import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Home,
    Book,
    CreditCard,
    User,
    BarChart,
    Calendar,
    Briefcase,
    Video,
    FileText,
    Users,
    ClipboardList,
    Truck,
    Hotel,
    Globe
} from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();
    const { user } = useAuth();

    // State for expanded menus (default 'Online Course' is expanded)
    const [expandedMenus, setExpandedMenus] = React.useState<string[]>(['Online Course']);

    const toggleMenu = (name: string) => {
        setExpandedMenus(prev =>
            prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]
        );
    };

    // Mapping based on the screenshot provided
    const allMenuItems = [
        { name: 'Dashboard', icon: Home, path: '/student', roles: ['Student'] },
        { name: 'My Profile', icon: User, path: '/student/profile', roles: ['Student'] },
        { name: 'Fees', icon: CreditCard, path: '/student/fees', roles: ['Student', 'Parent'] },
        {
            name: 'Online Course',
            icon: Globe,
            roles: ['Student'],
            children: [
                { name: 'Online Course', icon: Globe, path: '/student/courses', roles: ['Student'] },
                { name: 'Zoom Live Classes', icon: Video, path: '/student/zoom', roles: ['Student'] },
                { name: 'Gmeet Live Classes', icon: Video, path: '/student/gmeet', roles: ['Student'] },
            ]
        },
        { name: 'Class Timetable', icon: Calendar, path: '/student/timetable', roles: ['Student'] },
        { name: 'Lesson Plan', icon: ClipboardList, path: '/student/lesson-plan', roles: ['Student'] }, // Placeholder
        { name: 'Syllabus Status', icon: BarChart, path: '/student/syllabus', roles: ['Student'] }, // Placeholder
        { name: 'Homework', icon: Briefcase, path: '/student/assignments', roles: ['Student'] },
        { name: 'Online Exam', icon: FileText, path: '/student/exams', roles: ['Student'] },
        { name: 'Apply Leave', icon: Calendar, path: '/student/leave', roles: ['Student'] },
        { name: 'Visitor Book', icon: Users, path: '/student/visitors', roles: ['Student'] }, // Placeholder logic
        { name: 'Download Center', icon: FileText, path: '/student/documents', roles: ['Student'] },
        { name: 'Attendance', icon: Calendar, path: '/student/attendance', roles: ['Student'] },
        // ... more based on image
        { name: 'Notice Board', icon: FileText, path: '/student/notices', roles: ['Student'] },
        { name: 'Library', icon: Book, path: '/student/library', roles: ['Student'] },
        { name: 'Transport Routes', icon: Truck, path: '/student/transport', roles: ['Student'] },
        { name: 'Hostel Rooms', icon: Hotel, path: '/student/hostel', roles: ['Student'] },
    ];

    const filterItems = (items: any[]) => {
        return items.filter(item => {
            if (item.roles && user && !item.roles.includes(user.role)) return false;
            return true;
        });
    };

    const renderMenuItem = (item: any, depth = 0) => {
        const Icon = item.icon;
        const hasChildren = item.children && item.children.length > 0;
        const isExpanded = expandedMenus.includes(item.name);
        const isActive = !hasChildren && location.pathname === item.path;

        // Indentation class based on depth
        const paddingLeft = depth === 0 ? 'px-4' : 'pl-11 pr-4';

        if (hasChildren) {
            return (
                <div key={item.name}>
                    <button
                        onClick={() => toggleMenu(item.name)}
                        className={`
                            w-full flex items-center justify-between ${paddingLeft} py-3 transition-colors duration-200 group text-sm border-l-4 border-transparent
                            hover:bg-[#3d444b] hover:text-white text-[#aab3bc]
                        `}
                    >
                        <div className="flex items-center">
                            <Icon className={`w-4 h-4 mr-3 text-[#aab3bc] group-hover:text-white`} />
                            <span className="font-medium tracking-wide">{item.name}</span>
                        </div>
                        <span className="text-[#aab3bc]">
                            {isExpanded ? '−' : '+'}
                        </span>
                    </button>
                    {isExpanded && (
                        <div className="bg-[#262b30]">
                            {filterItems(item.children).map((child: any) => renderMenuItem(child, depth + 1))}
                        </div>
                    )}
                </div>
            );
        }

        const sid = new URLSearchParams(location.search).get('sid');
        const pathWithSid = sid ? `${item.path}?sid=${sid}` : item.path;

        return (
            <Link
                key={item.path}
                to={pathWithSid}
                onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                className={`
                    flex items-center ${paddingLeft} py-3 transition-colors duration-200 group text-sm border-l-4
                    ${isActive
                        ? 'bg-black text-[#f0ad4e] border-[#f0ad4e]'
                        : 'hover:bg-[#3d444b] hover:text-white border-transparent text-[#aab3bc]'}
                `}
            >
                <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-[#f0ad4e]' : 'text-[#aab3bc] group-hover:text-white'}`} />
                <span className="font-medium tracking-wide">{item.name}</span>
            </Link>
        );
    };

    return (
        <>
            {/* Mobile Toggle Button Removed (Moved to Header) */}

            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar Styles - Smart School Theme (Dark) */}
            <aside className={`
                fixed top-0 left-0 z-40 h-screen w-64 bg-[#2f353a] text-gray-300 transition-transform duration-300 ease-in-out font-sans flex flex-col
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="flex items-center h-16 px-4 bg-[#3d444b] shadow-sm shrink-0">
                    <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center mr-2 text-black font-bold text-xs">S</div>
                    <span className="font-bold text-lg text-white tracking-wide">SMART SCHOOL</span>
                </div>

                <div className="p-4 shrink-0">
                    <div className="flex items-center gap-3 px-2 py-3 bg-[#3d444b] rounded-lg border-l-4 border-yellow-500">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500">
                            <User size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase text-gray-400">Current Session</p>
                            <p className="text-xs font-bold text-white">2025-26</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-0 overflow-y-auto custom-scrollbar">
                    {filterItems(allMenuItems).map(item => renderMenuItem(item))}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;
