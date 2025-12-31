import React from 'react';
import { Briefcase } from 'lucide-react';

interface AssignmentListProps {
    assignments: any[];
}

const AssignmentList: React.FC<AssignmentListProps> = ({ assignments }) => {
    return (
        <div className="glass-panel p-6 rounded-xl">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <Briefcase className="w-4 h-4 text-purple-500" />
                My Assignments
            </h3>
            <div className="space-y-3">
                {assignments?.length > 0 ? assignments.map((asn: any) => (
                    <div key={asn.assignmentId} className="p-3 bg-white/50 rounded-lg border border-purple-100">
                        <p className="font-semibold text-sm text-gray-900">{asn.title}</p>
                        <p className="text-xs text-gray-600">{asn.className}</p>
                        <p className="text-xs text-gray-500 mt-1">Due: {new Date(asn.dueDate).toLocaleDateString()}</p>
                    </div>
                )) : <p className="text-sm text-gray-500">No active assignments.</p>}
            </div>
        </div>
    );
};

export default AssignmentList;
