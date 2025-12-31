import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';
import { MessageCircle, Calendar, CheckSquare, MessageSquare } from 'lucide-react';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';

interface HeaderProps {
    toggleSidebar: () => void;
}

interface Sibling {
    studentId: number;
    firstName: string;
    lastName: string;
    image?: string;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();
    const { studentId: activeStudentId, studentName } = useCurrentStudent();
    const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
    const [siblings, setSiblings] = React.useState<Sibling[]>([]);
    const [primaryStudent, setPrimaryStudent] = React.useState<Sibling | null>(null);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Primary Student (The logged in user's student profile)
                const meData = await apiClient.get<any>('/Students/me');
                const pDetails = meData.details || meData.Details;
                if (pDetails) {
                    setPrimaryStudent({
                        studentId: pDetails.studentId || pDetails.StudentId,
                        firstName: pDetails.name?.split(' ')[0] || user?.firstName || '',
                        lastName: pDetails.name?.split(' ').slice(1).join(' ') || user?.lastName || '',
                        image: pDetails.image || pDetails.Image
                    });
                }

                // 2. Fetch Siblings (Now returns only OTHER siblings due to server revert)
                const sData = await apiClient.get<any[]>('/Students/siblings');
                const normalizedSiblings = sData.map(s => ({
                    studentId: s.studentId || s.StudentId,
                    firstName: s.firstName || s.FirstName,
                    lastName: s.lastName || s.LastName,
                    image: s.image || s.Image || s.profileImage || s.ProfileImage
                }));
                setSiblings(normalizedSiblings);
            } catch (error) {
                console.error("Failed to fetch sibling data:", error);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    const switchSibling = (studentId: number | null) => {
        const url = new URL(window.location.href);
        if (studentId === null || (primaryStudent && studentId === primaryStudent.studentId)) {
            url.searchParams.delete('sid');
        } else {
            url.searchParams.set('sid', studentId.toString());
        }
        window.location.href = url.toString();
    };

    // Combine primary student with siblings for the full list
    const allAvailableStudents = [
        ...(primaryStudent ? [primaryStudent] : []),
        ...siblings
    ];

    return (
        <header className="h-16 bg-[#2f353a] shadow-sm flex items-center justify-between px-6 z-30 sticky top-0">
            {/* Left: School Name / Title */}
            <div className="flex items-center">
                {/* Mobile menu trigger */}
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden mr-4 text-gray-400 hover:text-white focus:outline-none"
                >
                    <span className="text-2xl">≡</span>
                </button>
                <div className="lg:ml-2">
                    <span className="text-yellow-500 font-bold text-lg flex items-center gap-2">
                        <span className="text-[#f0ad4e] tracking-wide">Mount Carmel School</span>
                    </span>
                </div>
            </div>

            {/* Right: Icons & Actions */}
            <div className="ml-auto flex items-center space-x-6">
                {/* Icons */}
                <div className="flex items-center space-x-4 text-gray-400">
                    <button className="hover:text-white transition-colors">
                        <Calendar size={18} />
                    </button>
                    <button className="hover:text-white transition-colors relative">
                        <CheckSquare size={18} />
                    </button>
                    <button className="hover:text-white transition-colors relative">
                        <MessageSquare size={18} />
                    </button>
                    <button className="hover:text-[#25D366] transition-colors relative">
                        <MessageCircle size={18} />
                    </button>
                </div>

                {/* Profile Dropdown */}
                <div className="flex items-center space-x-3 pl-4 border-l border-gray-600 relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-8 h-8 rounded-full bg-gray-600 overflow-hidden focus:outline-none ring-2 ring-transparent focus:ring-yellow-400"
                    >
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(studentName || (user?.firstName + ' ' + user?.lastName))}&background=random`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </button>

                    {isDropdownOpen && (
                        <div className="absolute right-0 top-12 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                            <div className="px-4 py-2 border-b border-gray-100">
                                <p className="text-sm font-semibold text-gray-700">{studentName || (user?.firstName + ' ' + user?.lastName)}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            </div>

                            {/* Switch Student Section (Only visible if there are siblings) */}
                            {siblings.length > 0 && (
                                <div className="py-2 border-b border-gray-100 text-left">
                                    <p className="px-4 py-1 text-[10px] uppercase font-bold text-gray-400 tracking-wider">Switch Student</p>
                                    {allAvailableStudents.map((student) => {
                                        const isActive = activeStudentId?.toString() === student.studentId?.toString();

                                        return (
                                            <button
                                                key={student.studentId}
                                                onClick={() => !isActive && switchSibling(student.studentId)}
                                                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 transition-colors
                                                    ${isActive ? 'bg-gray-100 cursor-default' : 'text-gray-700 hover:bg-gray-50'}`}
                                            >
                                                <img
                                                    src={`https://ui-avatars.com/api/?name=${student.firstName}+${student.lastName}&background=random&size=24`}
                                                    alt={student.firstName}
                                                    className="w-6 h-6 rounded-full"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="truncate font-medium">{student.firstName} {student.lastName}</p>
                                                    {isActive && <span className="text-[10px] text-green-600 font-bold uppercase tracking-tighter">Current</span>}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            <button
                                onClick={logout}
                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 underline decoration-dotted underline-offset-4"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
