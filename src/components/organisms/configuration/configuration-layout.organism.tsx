import { Outlet, NavLink } from 'react-router-dom';

export const ConfigurationLayout = () => {
    return (
        <div className="flex h-full">
            <div className="w-64 bg-gray-50 border-r border-gray-200 h-full p-4">
                <h2 className="text-lg font-semibold mb-4 text-skin-theme">Configuration</h2>
                <nav className="flex flex-col gap-2">
                    <NavLink
                        to="/configuration/domains"
                        className={({ isActive }) =>
                            `p-2 rounded transition-colors ${isActive ? 'bg-skin-theme text-blue' : 'hover:bg-gray-200 text-gray-700'
                            }`
                        }
                    >
                        Domains
                    </NavLink>
                    <NavLink
                        to="/configuration/document-types"
                        className={({ isActive }) =>
                            `p-2 rounded transition-colors ${isActive ? 'bg-skin-theme text-blue' : 'hover:bg-gray-200 text-gray-700'
                            }`
                        }
                    >
                        Document Types
                    </NavLink>
                    <NavLink
                        to="/configuration/forms"
                        className={({ isActive }) =>
                            `p-2 rounded transition-colors ${isActive ? 'bg-skin-theme text-blue' : 'hover:bg-gray-200 text-gray-700'
                            }`
                        }
                    >
                        Forms
                    </NavLink>
                </nav>
            </div>
            <div className="flex-1 p-6 overflow-auto">
                <Outlet />
            </div>
        </div>
    );
};
