

const events = [
    { id: 1, title: 'Science Fair', date: '2023-11-15', location: 'Auditorium', description: 'Annual science fair exhibition.' },
    { id: 2, title: 'Sports Day', date: '2023-11-20', location: 'School Ground', description: 'Inter-house sports competition.' },
    { id: 3, title: 'Parent-Teacher Meeting', date: '2023-11-25', location: 'Classrooms', description: 'Term 1 progress review.' },
];

export default function Events() {
    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">Upcoming Events</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        School events and important dates.
                    </p>
                </div>
            </div>
            <div className="mt-8 flow-root">
                <ul role="list" className="-my-5 divide-y divide-gray-200">
                    {events.map((event) => (
                        <li key={event.id} className="py-5">
                            <div className="relative focus-within:ring-2 focus-within:ring-indigo-500">
                                <h3 className="text-sm font-semibold text-gray-800">
                                    <span className="absolute inset-0" aria-hidden="true" />
                                    {event.title}
                                </h3>
                                <p className="mt-1 text-sm text-gray-600">{event.description}</p>
                                <div className="mt-2 flex items-center text-xs text-gray-500">
                                    <span className="mr-2">📅 {event.date}</span>
                                    <span>📍 {event.location}</span>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
