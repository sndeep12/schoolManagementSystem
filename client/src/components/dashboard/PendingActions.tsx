import React from 'react';
import { AlertCircle, Calendar, BookOpen, CreditCard, Star } from 'lucide-react';

interface PendingAction {
    type: 'Library' | 'Fee' | 'Exam' | 'Event';
    title: string;
    date: string;
    isUrgent: boolean;
}

interface PendingActionsProps {
    actions: PendingAction[];
}

const PendingActions: React.FC<PendingActionsProps> = ({ actions }) => {
    // If no actions, render nothing or an empty state? Dashboard handles null check usually.
    if (!actions || actions.length === 0) return null;

    const getIcon = (type: string) => {
        switch (type) {
            case 'Library': return <BookOpen size={16} className="text-blue-500" />;
            case 'Fee': return <CreditCard size={16} className="text-red-500" />;
            case 'Exam': return <AlertCircle size={16} className="text-orange-500" />;
            case 'Event': return <Star size={16} className="text-yellow-500" />;
            default: return <Calendar size={16} className="text-gray-500" />;
        }
    };

    return (
        <div className="space-y-3 max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
            {actions.map((action, index) => (
                <div
                    key={index}
                    className={`flex items-center gap-3 p-2.5 rounded-md border-l-2 ${action.isUrgent ? 'bg-red-50 border-red-500' : 'bg-gray-50 border-gray-300'}`}
                >
                    <div className="p-1.5 bg-white rounded-full shadow-sm shrink-0">
                        {getIcon(action.type)}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                        <p className={`font-bold text-sm truncate ${action.isUrgent ? 'text-red-700' : 'text-gray-800'}`}>
                            {action.title}
                        </p>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-gray-600">{action.type}</p>
                        <p className="text-[10px] text-gray-500">{action.date}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default PendingActions;
