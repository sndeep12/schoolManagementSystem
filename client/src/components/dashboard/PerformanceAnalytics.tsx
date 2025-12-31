import React from 'react';
import { BarChart2 } from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

interface PerformanceAnalyticsProps {
    data: any[];
}

const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({ data }) => {
    return (
        <div className="glass-panel p-6 rounded-xl lg:col-span-3">
            <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <BarChart2 className="w-4 h-4 text-indigo-500" />
                Class Performance Analytics (Mean Marks)
            </h3>
            <div className="h-64 w-full">
                {data?.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <XAxis dataKey="exam" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="average" fill="#6366f1" name="Average Marks" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="max" fill="#818cf8" name="Max Marks" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">No analytics data available</div>
                )}
            </div>
        </div>
    );
};

export default PerformanceAnalytics;
