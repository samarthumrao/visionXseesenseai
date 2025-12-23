import React, { useState, useEffect } from 'react';
import { Plus, MessageSquare, LogOut, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Session {
    id: string;
    date: string;
    title: string;
}

export const Sidebar: React.FC<{ isOpen: boolean; toggle: () => void }> = ({ isOpen, toggle }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<Session[]>([]);

    useEffect(() => {
        // Mock Data - In real app, fetch from DB
        setSessions([
            { id: '1', date: 'Today', title: 'Kitchen Assistant' },
            { id: '2', date: 'Yesterday', title: 'Reading Prescription' },
            { id: '3', date: 'Dec 20', title: 'Park Navigation' },
        ]);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 transition-opacity md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={toggle}
            />

            {/* Sidebar Container */}
            <aside className={`
        fixed top-0 left-0 z-50 h-full bg-gray-900 border-r border-gray-800 transition-all duration-300 flex flex-col
        ${isOpen ? 'w-64 translate-x-0' : '-translate-x-full md:translate-x-0 md:w-20'}
      `}>
                {/* Expand/Collapse Toggle (Desktop only visually, roughly) */}
                <button
                    onClick={toggle}
                    className="absolute -right-3 top-20 bg-gray-800 border border-gray-700 rounded-full p-1 text-gray-400 hover:text-white hidden md:flex"
                >
                    {isOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                </button>

                {/* New Chat Button */}
                <div className="p-4">
                    <button
                        onClick={() => window.location.reload()} // Simple reset for now
                        className={`
                    flex items-center gap-3 w-full bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all
                    ${isOpen ? 'px-4 py-3' : 'p-3 justify-center'}
                `}
                        title="New Chat"
                    >
                        <Plus className="w-5 h-5 shrink-0" />
                        {isOpen && <span className="font-bold text-sm whitespace-nowrap">New Session</span>}
                    </button>
                </div>

                {/* History List */}
                <div className="flex-1 overflow-y-auto py-2 px-2 scrollbar-thin scrollbar-thumb-gray-800">
                    {isOpen && <h3 className="text-xs font-bold text-gray-500 px-4 mb-2 uppercase tracking-wider">Recent</h3>}

                    <div className="space-y-1">
                        {sessions.map(session => (
                            <button
                                key={session.id}
                                className={`
                            w-full flex items-center gap-3 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-colors
                            ${isOpen ? 'px-4 py-3 text-left' : 'p-3 justify-center'}
                        `}
                                title={session.title}
                            >
                                <MessageSquare className="w-4 h-4 shrink-0" />
                                {isOpen && (
                                    <div className="overflow-hidden">
                                        <p className="text-sm truncate">{session.title}</p>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* User Footer */}
                <div className="p-4 border-t border-gray-800">
                    <div className={`flex items-center gap-3 ${!isOpen && 'justify-center'}`}>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                            {user?.name?.[0].toUpperCase() || 'U'}
                        </div>
                        {isOpen && (
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            </div>
                        )}
                    </div>

                    {isOpen && (
                        <button
                            onClick={handleLogout}
                            className="mt-4 w-full flex items-center justify-center gap-2 text-xs text-red-400 hover:bg-red-900/10 py-2 rounded transition-colors"
                        >
                            <LogOut className="w-3 h-3" /> Sign Out
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
};
