import React from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: {
        label: string;
        onClick: () => void;
        icon?: React.ComponentType<{ className?: string }>;
    };
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action }) => {
    return (
        <div className="sm:flex sm:items-center">
            <div className="sm:flex-auto">
                <h1 className="text-base font-semibold leading-6 text-gray-900">{title}</h1>
                {description && (
                    <p className="mt-2 text-sm text-gray-700">
                        {description}
                    </p>
                )}
            </div>
            {action && (
                <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
                    <button
                        type="button"
                        onClick={action.onClick}
                        className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        {action.icon && <action.icon className="h-5 w-5 inline-block mr-1" />}
                        {action.label}
                    </button>
                </div>
            )}
        </div>
    );
};

export default PageHeader;
