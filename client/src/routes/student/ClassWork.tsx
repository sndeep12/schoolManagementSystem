

const classWork = [
    { id: 1, title: 'Chapter 5 Notes', subject: 'History', date: '2023-10-05', type: 'Notes' },
    { id: 2, title: 'Lab Report', subject: 'Chemistry', date: '2023-10-04', type: 'Lab' },
    { id: 3, title: 'Reading Comprehension', subject: 'English', date: '2023-10-03', type: 'Activity' },
];

export default function ClassWork() {
    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">Class Work</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Materials and activities from class.
                    </p>
                </div>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {classWork.map((item) => (
                    <div
                        key={item.id}
                        className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
                    >
                        <div className="min-w-0 flex-1">
                            <span className="absolute inset-0" aria-hidden="true" />
                            <p className="text-sm font-medium text-gray-900">{item.title}</p>
                            <p className="truncate text-sm text-gray-500">{item.subject} - {item.type}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
