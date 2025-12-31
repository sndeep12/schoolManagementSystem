import React from 'react';

interface StatusBadgeProps {
    isActive: boolean;
    activeLabel?: string;
    inactiveLabel?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
    isActive,
    activeLabel = 'Active',
    inactiveLabel = 'Inactive'
}) => {
    return (
        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${isActive
                ? 'bg-green-50 text-green-700 ring-green-600/20'
                : 'bg-red-50 text-red-700 ring-red-600/20'
            }`}>
            {isActive ? activeLabel : inactiveLabel}
        </span>
    );
};

export default StatusBadge;
