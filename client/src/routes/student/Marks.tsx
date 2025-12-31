import { useState, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

// --- Types ---
interface SubjectMark {
    year: string;
    assessment: string;
    subject: string;
    pt: { score: number; scaled: number };
    sea: { score: number; scaled: number };
    ma: { score: number; scaled: number };
    nb: number;
    hye: number;
    obtained: number;
    grade: string;
}

// --- Mock Data ---
const studentInfo = {
    name: "Mokshith Sajja",
    grade: "V",
    section: "A",
    rollNo: "G5A14",
    dob: "12 Aug 2014",
    admissionNo: "20190045"
};

const allMarksData: SubjectMark[] = [
    // 2025-26 Term 1
    { year: "2025-26", assessment: "Term 1", subject: "ELA", pt: { score: 27.0, scaled: 3.4 }, sea: { score: 4.0, scaled: 1.0 }, ma: { score: 22.0, scaled: 5.5 }, nb: 5.0, hye: 57.0, obtained: 71.9, grade: "B2" },
    { year: "2025-26", assessment: "Term 1", subject: "II LANGUAGE", pt: { score: 13.0, scaled: 1.6 }, sea: { score: 16.5, scaled: 4.1 }, ma: { score: 17.5, scaled: 4.4 }, nb: 4.5, hye: 52.5, obtained: 67.1, grade: "B2" },
    { year: "2025-26", assessment: "Term 1", subject: "MATH", pt: { score: 28.5, scaled: 3.6 }, sea: { score: 12.0, scaled: 3.0 }, ma: { score: 10.0, scaled: 2.5 }, nb: 4.0, hye: 49.5, obtained: 62.6, grade: "B2" },
    { year: "2025-26", assessment: "Term 1", subject: "SCIENCE", pt: { score: 36.0, scaled: 4.5 }, sea: { score: 19.0, scaled: 4.8 }, ma: { score: 20.0, scaled: 5.0 }, nb: 5.0, hye: 60.5, obtained: 79.8, grade: "B1" },
    { year: "2025-26", assessment: "Term 1", subject: "SOCIAL SCIENCE", pt: { score: 30.0, scaled: 3.8 }, sea: { score: 18.0, scaled: 4.5 }, ma: { score: 14.0, scaled: 3.5 }, nb: 5.0, hye: 45.5, obtained: 62.3, grade: "B2" },
    { year: "2025-26", assessment: "Term 1", subject: "ICT", pt: { score: 37.0, scaled: 4.6 }, sea: { score: 16.0, scaled: 4.0 }, ma: { score: 20.0, scaled: 5.0 }, nb: 5.0, hye: 69.0, obtained: 87.6, grade: "A2" },

    // 2024-25 Term 2
    { year: "2024-25", assessment: "Term 2", subject: "ELA", pt: { score: 35.0, scaled: 4.4 }, sea: { score: 18.0, scaled: 4.5 }, ma: { score: 18.0, scaled: 4.5 }, nb: 5.0, hye: 70.0, obtained: 88.4, grade: "A2" },
    { year: "2024-25", assessment: "Term 2", subject: "II LANGUAGE", pt: { score: 30.0, scaled: 3.8 }, sea: { score: 15.0, scaled: 3.8 }, ma: { score: 16.0, scaled: 4.0 }, nb: 4.5, hye: 65.0, obtained: 81.1, grade: "A2" },
    { year: "2024-25", assessment: "Term 2", subject: "MATH", pt: { score: 38.0, scaled: 4.8 }, sea: { score: 19.0, scaled: 4.8 }, ma: { score: 19.0, scaled: 4.8 }, nb: 5.0, hye: 75.0, obtained: 94.4, grade: "A1" },
    { year: "2024-25", assessment: "Term 2", subject: "SCIENCE", pt: { score: 32.0, scaled: 4.0 }, sea: { score: 17.0, scaled: 4.3 }, ma: { score: 18.0, scaled: 4.5 }, nb: 5.0, hye: 68.0, obtained: 85.8, grade: "A2" },
    { year: "2024-25", assessment: "Term 2", subject: "SOCIAL SCIENCE", pt: { score: 34.0, scaled: 4.3 }, sea: { score: 16.0, scaled: 4.0 }, ma: { score: 17.0, scaled: 4.3 }, nb: 5.0, hye: 62.0, obtained: 79.6, grade: "B1" },
    { year: "2024-25", assessment: "Term 2", subject: "ICT", pt: { score: 39.0, scaled: 4.9 }, sea: { score: 19.0, scaled: 4.8 }, ma: { score: 20.0, scaled: 5.0 }, nb: 5.0, hye: 78.0, obtained: 97.7, grade: "A1" },
];



const gradeScale = [
    { range: "91-100", grade: "A1" },
    { range: "81-90", grade: "A2" },
    { range: "71-80", grade: "B1" },
    { range: "61-70", grade: "B2" },
    { range: "51-60", grade: "C1" },
    { range: "41-50", grade: "C2" },
    { range: "33-40", grade: "D" },
    { range: "32 & Below", grade: "E" },
];

const coScholasticScale = [
    { status: "Beginner", grade: "B" },
    { status: "Progressing", grade: "P" },
    { status: "Accomplished", grade: "A" },
];

const pieData = [
    { name: 'Yoga', value: 30, color: '#F59E0B' },
    { name: 'Theatre', value: 30, color: '#3B82F6' },
    { name: 'Basketball', value: 40, color: '#8B5CF6' },
];

// --- Icons (SVGs) ---
const Icons = {
    AcademicCap: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>,
    Calendar: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    ChartBar: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    User: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    CheckCircle: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    Printer: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
};

export default function Marks() {
    const [selectedYear, setSelectedYear] = useState("2025-26");
    const [selectedAssessment, setSelectedAssessment] = useState("Term 1");

    const years = Array.from(new Set(allMarksData.map(m => m.year)));
    const assessments = Array.from(new Set(allMarksData.map(m => m.assessment)));

    const filteredMarks = useMemo(() => {
        return allMarksData.filter(m =>
            (selectedYear === "All" || m.year === selectedYear) &&
            (selectedAssessment === "All" || m.assessment === selectedAssessment)
        );
    }, [selectedYear, selectedAssessment]);

    const totals = useMemo(() => {
        if (filteredMarks.length === 0) return { hye: 0, obtained: 0, grade: "-" };
        const totalHye = filteredMarks.reduce((acc, curr) => acc + curr.hye, 0);
        const totalObtained = filteredMarks.reduce((acc, curr) => acc + curr.obtained, 0);
        const avg = totalObtained / filteredMarks.length;
        const grade = gradeScale.find(g => {
            const [min, max] = g.range.includes('&') ? [0, 32] : g.range.split('-').map(Number);
            return avg >= min && avg <= (max || 100);
        })?.grade || "-";
        return { hye: totalHye, obtained: totalObtained, grade };
    }, [filteredMarks]);

    const scholasticData = filteredMarks.map(m => ({
        name: m.subject,
        score: m.obtained,
        fullMark: 100
    }));



    const attendance = 95.5;
    const remarks = "A talented debator who can conquer the sky. Shows exceptional leadership qualities.";

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 print:bg-white print:p-0">
            {/* --- Web Background (Hidden on Print) --- */}
            <div className="fixed inset-0 z-0 pointer-events-none print:hidden overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/20 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-400/20 blur-[120px]" />
                <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-fuchsia-300/20 blur-[100px]" />
            </div>

            {/* --- Main Content --- */}
            <div className="relative z-10 max-w-[1600px] mx-auto p-4 md:p-8 print:p-0 print:max-w-none">

                {/* --- Header / Hero Section --- */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6 print:hidden">
                    <div>
                        <h1 className="text-4xl font-serif font-bold text-slate-900 tracking-tight mb-2">
                            Academic Report
                        </h1>
                        <p className="text-slate-500 font-medium flex items-center gap-2">
                            <Icons.AcademicCap />
                            {studentInfo.name} • {studentInfo.grade} - {studentInfo.section}
                        </p>
                    </div>

                    {/* Glass Filters */}
                    <div className="flex gap-3 bg-white/60 backdrop-blur-md p-2 rounded-2xl border border-white/50 shadow-sm">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-indigo-500">
                                <Icons.Calendar />
                            </div>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="appearance-none bg-white/50 hover:bg-white/80 transition-colors border-0 rounded-xl py-2.5 pl-10 pr-8 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/50 cursor-pointer outline-none min-w-[140px]"
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                                <option value="All">All Years</option>
                            </select>
                        </div>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-indigo-500">
                                <Icons.CheckCircle />
                            </div>
                            <select
                                value={selectedAssessment}
                                onChange={(e) => setSelectedAssessment(e.target.value)}
                                className="appearance-none bg-white/50 hover:bg-white/80 transition-colors border-0 rounded-xl py-2.5 pl-10 pr-8 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/50 cursor-pointer outline-none min-w-[140px]"
                            >
                                {assessments.map(a => <option key={a} value={a}>{a}</option>)}
                                <option value="All">All Exams</option>
                            </select>
                        </div>
                        <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition-colors shadow-lg shadow-indigo-500/30">
                            <Icons.Printer />
                        </button>
                    </div>
                </div>

                {/* --- Report Card Container (Paper for Print, Glass for Web) --- */}
                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden print:shadow-none print:border-none print:rounded-none print:bg-white print:backdrop-blur-none">

                    {/* Print Header (Visible only on Print) */}
                    <div className="hidden print:flex flex-col items-center pt-8 pb-6 border-b border-slate-200">
                        <div className="border-2 border-red-800 p-3 mb-2">
                            <h1 className="text-3xl font-serif font-bold text-red-800 uppercase tracking-widest leading-none text-center">Birla<br />Open Minds</h1>
                            <p className="text-xs text-red-800 uppercase font-bold tracking-[0.2em] mt-1 text-center">International School</p>
                        </div>
                        <h2 className="text-2xl font-serif font-bold text-slate-800 mt-2">Report Card</h2>
                        <p className="text-slate-500">{selectedAssessment} • {selectedYear}</p>
                    </div>

                    {/* --- Student Profile Card --- */}
                    <div className="p-8 grid grid-cols-1 lg:grid-cols-4 gap-8 border-b border-slate-100/50">
                        {/* Avatar & Basic Info */}
                        <div className="lg:col-span-3 flex flex-col md:flex-row gap-6 items-center md:items-start">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-3xl font-serif font-bold shadow-lg shadow-indigo-500/30">
                                {studentInfo.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div className="text-center md:text-left flex-1">
                                <h2 className="text-3xl font-bold text-slate-800 mb-2">{studentInfo.name}</h2>
                                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-medium text-slate-500">
                                    <span className="bg-slate-100 px-3 py-1 rounded-full border border-slate-200">Class: <strong className="text-slate-700">{studentInfo.grade} - {studentInfo.section}</strong></span>
                                    <span className="bg-slate-100 px-3 py-1 rounded-full border border-slate-200">Roll No: <strong className="text-slate-700">{studentInfo.rollNo}</strong></span>
                                    <span className="bg-slate-100 px-3 py-1 rounded-full border border-slate-200">DOB: <strong className="text-slate-700">{studentInfo.dob}</strong></span>
                                    <span className="bg-slate-100 px-3 py-1 rounded-full border border-slate-200">Adm No: <strong className="text-slate-700">{studentInfo.admissionNo}</strong></span>
                                </div>
                                <div className="mt-4 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-indigo-900 text-sm italic">
                                    "{remarks}"
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="flex flex-col justify-center gap-3">
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Attendance</span>
                                <span className="text-xl font-bold text-emerald-600">{attendance}%</span>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Grade</span>
                                <span className="text-xl font-bold text-indigo-600">{totals.grade}</span>
                            </div>
                        </div>
                    </div>

                    {/* --- Marks Data Grid --- */}
                    <div className="p-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><Icons.ChartBar /></div>
                            <h3 className="text-xl font-bold text-slate-800">Academic Performance</h3>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-white">
                            <table className="w-full text-sm text-center">
                                <thead>
                                    <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-200">
                                        <th className="p-4 text-left font-bold w-1/4">Subject</th>
                                        <th className="p-4 font-semibold">PT (5)</th>
                                        <th className="p-4 font-semibold">SEA (5)</th>
                                        <th className="p-4 font-semibold">MA (5)</th>
                                        <th className="p-4 font-semibold">NB (5)</th>
                                        <th className="p-4 font-semibold">Exam (80)</th>
                                        <th className="p-4 font-bold text-indigo-600 bg-indigo-50/30">Total (100)</th>
                                        <th className="p-4 font-bold">Grade</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredMarks.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="p-4 text-left font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">{row.subject}</td>
                                            <td className="p-4 text-slate-600">{row.pt.scaled.toFixed(1)}</td>
                                            <td className="p-4 text-slate-600">{row.sea.scaled.toFixed(1)}</td>
                                            <td className="p-4 text-slate-600">{row.ma.scaled.toFixed(1)}</td>
                                            <td className="p-4 text-slate-600">{row.nb.toFixed(1)}</td>
                                            <td className="p-4 text-slate-600">{row.hye.toFixed(1)}</td>
                                            <td className="p-4 font-bold text-indigo-700 bg-indigo-50/30">{row.obtained.toFixed(1)}</td>
                                            <td className="p-4">
                                                <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${row.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' :
                                                    row.grade.startsWith('B') ? 'bg-blue-100 text-blue-700' :
                                                        'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {row.grade}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {/* Total Row */}
                                    <tr className="bg-slate-50 font-bold text-slate-800 border-t-2 border-slate-200">
                                        <td className="p-4 text-right uppercase tracking-wider text-xs text-slate-500">Grand Total</td>
                                        <td colSpan={4}></td>
                                        <td className="p-4">{totals.hye.toFixed(1)}</td>
                                        <td className="p-4 text-indigo-700 bg-indigo-50/50">{totals.obtained.toFixed(1)}</td>
                                        <td className="p-4 text-lg">{totals.grade}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* --- Analytics Section --- */}
                    <div className="p-8 bg-slate-50/50 border-t border-slate-200">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                            <span className="w-1 h-6 bg-indigo-500 rounded-full"></span>
                            Analytics & Co-Scholastic
                        </h3>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Performance Chart */}
                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Subject Performance Trend</h4>
                                <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={scholasticData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} dy={10} />
                                            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                            <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Co-Scholastic Pie */}
                            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">Activities</h4>
                                <div className="flex-1 min-h-[200px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-4 space-y-2">
                                    {coScholasticScale.map((item, i) => (
                                        <div key={i} className="flex justify-between text-xs text-slate-500 border-b border-slate-50 pb-1 last:border-0">
                                            <span>{item.status}</span>
                                            <span className="font-bold text-slate-700">{item.grade}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- Footer & Signatures --- */}
                    <div className="p-8 border-t border-slate-200 bg-white">
                        <div className="grid grid-cols-2 gap-12 mt-8">
                            <div className="text-center">
                                <div className="h-16 border-b-2 border-slate-200 mb-2"></div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Class Teacher</p>
                            </div>
                            <div className="text-center">
                                <div className="h-16 border-b-2 border-slate-200 mb-2 flex items-end justify-center">
                                    <span className="font-script text-2xl text-indigo-900 opacity-80 rotate-[-5deg] mb-2">Principal Signature</span>
                                </div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Principal</p>
                            </div>
                        </div>
                        <div className="text-center mt-8 text-[10px] text-slate-300 uppercase tracking-[0.2em]">
                            Generated by School System • {new Date().toLocaleDateString()}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
