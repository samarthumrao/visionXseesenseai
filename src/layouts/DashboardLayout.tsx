import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Sidebar } from '../components/Sidebar';
import { Menu } from 'lucide-react';

export const RequireAuth: React.FC<{ children: JSX.Element }> = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;

    return children;
};

export const DashboardLayout: React.FC = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-black flex font-sans">
            <Sidebar isOpen={sidebarOpen} toggle={() => setSidebarOpen(!sidebarOpen)} />

            <div className={`flex-1 transition-all duration-300 flex flex-col ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'}`}>
                {/* Mobile Header Toggle */}
                <button
                    className="md:hidden fixed top-4 left-4 z-40 p-2 bg-gray-800 rounded-lg text-white"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    <Menu className="w-6 h-6" />
                </button>

                <Outlet />
            </div>
        </div>
    );
};
