import React from 'react';
import { FileText } from 'lucide-react';

interface ExamScheduleProps {
    exams: any[];
}

const ExamSchedule: React.FC<ExamScheduleProps> = ({ exams }) => {
    return (
        <div className="glass-panel p-6 rounded-xl">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-orange-500" />
                Exam Schedule
            </h3>
            <div className="space-y-3">
                {exams?.length > 0 ? exams.map((exam: any) => (
                    <div key={exam.examId} className="p-3 bg-white/50 rounded-lg border border-orange-100">
                        <p className="font-semibold text-sm text-gray-900">{exam.title}</p>
                        <p className="text-xs text-gray-600">{exam.className} • {exam.subjectName}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(exam.date).toLocaleDateString()}</p>
                    </div>
                )) : <p className="text-sm text-gray-500">No upcoming exams.</p>}
            </div>
        </div>
    );
};

export default ExamSchedule;
