import React from 'react';
import { VideoFeed } from '../../components/VideoFeed';
import { Controls } from '../../components/Controls';
import { useLiveSession } from '../../hooks/useLiveSession';
import { SessionStatus } from '../../types';
import { Eye, Brain, Clock, MapPin } from 'lucide-react';

export const VisionApp: React.FC = () => {
    const { status, startSession, stopSession, videoRef, imgRef, canvasRef, currentConfig, isAiSpeaking, savedObjects } = useLiveSession();
    const isConnected = status === SessionStatus.CONNECTED;

    return (
        <div className="min-h-screen bg-black text-gray-100 flex flex-col font-sans selection:bg-blue-500/30">

            {/* Header */}
            <header className="py-6 px-4 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-lg">
                            <Eye className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-white">See-Sense AI</h1>
                            <p className="text-xs text-blue-300 font-medium">VISION ASSISTANT</p>
                        </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold border ${isConnected
                        ? 'bg-green-900/30 border-green-700 text-green-400'
                        : 'bg-gray-800 border-gray-700 text-gray-500'
                        }`}>
                        {status.replace('_', ' ')}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-start p-4 md:p-8 gap-8 max-w-4xl mx-auto w-full">

                {/* Intro Text (only when not connected) */}
                {status === SessionStatus.DISCONNECTED && (
                    <div className="text-center space-y-4 max-w-lg mt-4 mb-2">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                            Your Eyes, Augmented.
                        </h2>
                        <p className="text-gray-400 text-lg leading-relaxed">
                            Connect to allow See-Sense AI to see your world. Support for Webcam and DroidCam (IP) available.
                        </p>
                    </div>
                )}

                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Video Viewport */}
                    <div className="flex flex-col gap-4">
                        <div className="w-full flex justify-center">
                            <VideoFeed
                                videoRef={videoRef}
                                imgRef={imgRef}
                                canvasRef={canvasRef}
                                isActive={isConnected || status === SessionStatus.CONNECTING}
                                config={currentConfig}
                                isAiSpeaking={isAiSpeaking}
                            />
                        </div>
                        {/* Action Area */}
                        <div className="bg-gray-900/50 backdrop-blur-sm p-6 rounded-3xl border border-gray-800 shadow-xl">
                            <Controls
                                status={status}
                                onStart={startSession}
                                onStop={stopSession}
                            />
                        </div>
                    </div>

                    {/* Right Column: Memory Bank & Instructions */}
                    <div className="flex flex-col gap-6 h-full">
                        {/* Memory Bank */}
                        <div className="flex-1 bg-gray-900/30 border border-gray-800 rounded-2xl overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-gray-800 bg-gray-900/60 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-blue-400">
                                    <Brain className="w-5 h-5" />
                                    <h3 className="font-bold text-sm tracking-wider uppercase">Memory Bank</h3>
                                </div>
                                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{savedObjects.length} items</span>
                            </div>

                            <div className="flex-1 p-4 overflow-y-auto min-h-[300px] max-h-[500px] space-y-3">
                                {savedObjects.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-3 p-8">
                                        <Brain className="w-12 h-12 opacity-20" />
                                        <p className="text-sm text-center">
                                            No objects saved yet.<br />
                                            Tell Vision: <span className="text-blue-400">"Remember my keys are on the table."</span>
                                        </p>
                                    </div>
                                ) : (
                                    savedObjects.map((obj) => (
                                        <div key={obj.id} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 flex flex-col gap-2 hover:border-blue-500/30 transition-colors animate-in slide-in-from-right-2 fade-in duration-300">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-blue-100">{obj.name}</h4>
                                                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {obj.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div className="flex gap-2 text-sm text-gray-300 bg-black/20 p-2 rounded-lg">
                                                <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                                                <p>{obj.detail}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Help / Tips */}
                        <div className="bg-blue-900/10 border border-blue-900/30 p-4 rounded-xl text-xs text-blue-300 space-y-2">
                            <h4 className="font-bold text-blue-200">Voice Commands</h4>
                            <ul className="space-y-1 list-disc list-inside opacity-80">
                                <li>"Where are my keys?"</li>
                                <li>"Remember the medication is in the top drawer."</li>
                                <li>"What is in front of me?"</li>
                                <li>"Read this sign."</li>
                            </ul>
                        </div>
                    </div>
                </div>

            </main>

            {/* Footer */}
            <footer className="py-6 text-center text-gray-600 text-sm border-t border-gray-900">
                <p>Powered by Google Gemini Multimodal Live API</p>
            </footer>
        </div>
    );
};
