import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Shield, Brain, ArrowRight, Activity, Globe } from 'lucide-react';

export const LandingPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-blue-500/30 flex flex-col">
            {/* Navigation */}
            <nav className="border-b border-gray-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-lg">
                            <Eye className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">See-Sense AI</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate('/app')}
                            className="px-5 py-2.5 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all flex items-center gap-2 text-sm"
                        >
                            Launch App <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -z-10" />

                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider mb-4 animate-fade-in-up">
                        <Activity className="w-3 h-3" /> Powered by Gemini Framework
                    </div>

                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
                        See the world <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400">
                            through AI eyes.
                        </span>
                    </h1>

                    <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        Your intelligent visual assistant for real-time object detection, scene description, and safe navigation. Designed for everyone.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                        <button
                            onClick={() => navigate('/app')}
                            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full transition-all transform hover:scale-105 shadow-lg shadow-blue-900/50 text-lg"
                        >
                            Get Started Now
                        </button>
                        <button className="w-full sm:w-auto px-8 py-4 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 font-bold rounded-full transition-all">
                            View Demo
                        </button>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-gray-900/30 border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Core Capabilities</h2>
                        <p className="text-gray-400">Everything you need to navigate the world with confidence.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<Eye className="w-8 h-8 text-blue-400" />}
                            title="Real-time Vision"
                            description="Instantly identify objects, text, and scenes using your camera with low-latency AI processing."
                        />
                        <FeatureCard
                            icon={<Brain className="w-8 h-8 text-purple-400" />}
                            title="Smart Memory"
                            description="Teach the AI to remember locations of your personal items like keys, wallet, or medication."
                        />
                        <FeatureCard
                            icon={<Shield className="w-8 h-8 text-green-400" />}
                            title="Safety First"
                            description="Proactive obstacle detection and hazard warnings to ensure you move safely."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-gray-900 bg-black mt-auto">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
                    <p>&copy; 2025 See-Sense AI. All rights reserved.</p>
                    <div className="flex gap-6 mt-4 md:mt-0">
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors flex items-center gap-2">
                            <Globe className="w-3 h-3" /> Global Access
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
    <div className="p-8 bg-gray-900/50 border border-gray-800 hover:border-blue-500/30 rounded-2xl transition-all duration-300 hover:bg-gray-800 group">
        <div className="mb-6 p-4 bg-black/50 rounded-xl inline-block group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
);
