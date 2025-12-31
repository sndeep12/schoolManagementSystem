import React from 'react';
import { FileText, StickyNote } from 'lucide-react';

interface AttendanceStatsProps {
    themeColor: string;
    overallPercentage: number;
    totalWorkingDays: number;
    totalPresent: number;
    totalAbsent: number;
    totalLate: number;
}

export const AttendanceStats: React.FC<AttendanceStatsProps> = ({
    themeColor,
    overallPercentage,
    totalWorkingDays,
    totalPresent,
    totalAbsent,
    totalLate
}) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
            {/* Progress Circle */}
            <div className="flex items-center gap-4">
                <div className="relative w-16 h-16">
                    <svg className="w-full h-full" viewBox="0 0 36 36">
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eee" strokeWidth="3" />
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={themeColor} strokeWidth="3" strokeDasharray={`${overallPercentage}, 100`} />
                    </svg>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold text-gray-700">
                        {Math.round(overallPercentage)}%
                    </div>
                </div>
                <div>
                    <div className="text-sm text-gray-500">Overall Attendance %</div>
                    <div className="text-xl font-bold text-teal-600">{overallPercentage.toFixed(2)} %</div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="flex gap-8 text-center">
                <StatItem label="Total Working Days" value={totalWorkingDays} color="text-orange-500" />
                <StatItem label="Total Present" value={totalPresent} color="text-green-500" />
                <StatItem label="Total Absents" value={totalAbsent} color="text-red-500" />
                <StatItem label="Total Lates" value={totalLate} color="text-yellow-500" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
                <ActionButton icon={FileText} label="Apply Leave" sublabel="LEAVE" color="bg-blue-500 hover:bg-blue-600" />
                <ActionButton icon={StickyNote} label="Special Notes" sublabel="NOTE" color="bg-purple-500 hover:bg-purple-600" />
            </div>
        </div>
    );
};

const StatItem: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
    <div>
        <div className="text-xs text-gray-500 uppercase">{label}</div>
        <div className={`text-lg font-bold ${color}`}>{value}</div>
    </div>
);

const ActionButton: React.FC<{ icon: any; label: string; sublabel: string; color: string }> = ({ icon: Icon, label, sublabel, color }) => (
    <button className={`flex items-center gap-2 ${color} text-white px-4 py-2 rounded-lg shadow-sm transition-colors`}>
        <Icon className="w-4 h-4" />
        <div className="text-left">
            <div className="text-[10px] uppercase font-bold opacity-75">{sublabel}</div>
            <div className="text-sm font-semibold leading-none">{label}</div>
        </div>
    </button>
);
