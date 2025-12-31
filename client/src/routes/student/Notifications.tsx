

const notifications = [
    { id: 1, message: 'Math class cancelled tomorrow', sender: 'Mr. Smith', date: '1h ago' },
    { id: 2, message: 'New assignment uploaded for Science', sender: 'Mrs. Johnson', date: '3h ago' },
    { id: 3, message: 'School closed for holiday on Friday', sender: 'Principal', date: '1d ago' },
];

export default function Notifications() {
    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-base font-semibold leading-6 text-gray-900">Notifications</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Messages from your teachers and school administration.
                    </p>
                </div>
            </div>
            <div className="mt-8 flow-root">
                <ul role="list" className="-my-5 divide-y divide-gray-200">
                    {notifications.map((notification) => (
                        <li key={notification.id} className="py-5">
                            <div className="relative focus-within:ring-2 focus-within:ring-indigo-500">
                                <h3 className="text-sm font-semibold text-gray-800">
                                    <span className="absolute inset-0" aria-hidden="true" />
                                    {notification.sender}
                                </h3>
                                <p className="mt-1 text-sm text-gray-600 line-clamp-2">{notification.message}</p>
                                <p className="mt-1 text-xs text-gray-400">{notification.date}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
