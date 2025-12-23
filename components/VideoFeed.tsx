import React from 'react';
import { CameraConfig } from '../types';

interface VideoFeedProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  imgRef: React.RefObject<HTMLImageElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isActive: boolean;
  config: CameraConfig;
  isAiSpeaking: boolean;
}

export const VideoFeed: React.FC<VideoFeedProps> = ({ videoRef, imgRef, canvasRef, isActive, config, isAiSpeaking }) => {
  return (
    <div className={`relative w-full max-w-lg aspect-[3/4] md:aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${
        isAiSpeaking ? 'border-4 border-blue-500 shadow-blue-500/20' : 'border-2 border-gray-800'
    }`}>
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
          <div className="text-center p-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p className="text-xl font-medium">Camera Off</p>
            <p className="text-sm mt-2">Start the assistant to activate vision.</p>
          </div>
        </div>
      )}

      {/* Device Camera Feed */}
      <video
        ref={videoRef}
        className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${isActive && config.mode === 'device' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        autoPlay
        playsInline
        muted
      />

      {/* DroidCam / IP Feed */}
      <img
        ref={imgRef}
        alt="DroidCam Feed"
        className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${isActive && config.mode === 'ip' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      <canvas ref={canvasRef} className="hidden" />
      
      {/* HUD Overlay - Active when live */}
      {isActive && (
        <div className="absolute inset-0 pointer-events-none z-20">
            {/* Scanning Line Animation */}
            <div className="absolute inset-x-0 h-1 bg-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-[scan_2s_linear_infinite]" />
            
            {/* Corner Markers */}
            <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/50 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/50 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/50 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white/50 rounded-br-lg" />

            {/* Center Reticle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className={`w-12 h-12 border border-white/30 rounded-full flex items-center justify-center transition-all duration-300 ${isAiSpeaking ? 'scale-110 border-blue-400 border-2' : 'scale-100'}`}>
                    <div className={`w-1 h-1 bg-white rounded-full ${isAiSpeaking ? 'animate-ping' : ''}`} />
                </div>
            </div>

            {/* Status Labels */}
            <div className="absolute top-4 left-4 flex flex-col gap-1">
                 <div className="bg-red-600/90 text-white px-3 py-1 rounded-full flex items-center gap-2 animate-pulse w-fit">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-xs font-bold uppercase tracking-wider">
                        {config.mode === 'ip' ? 'DroidCam' : 'Live'}
                    </span>
                </div>
                <div className="bg-black/50 backdrop-blur px-2 py-0.5 rounded text-[10px] text-blue-200 font-mono">
                    {config.mode === 'device' ? 'CAM_SRC: LOCAL' : 'CAM_SRC: NET_IP'}
                </div>
            </div>

            {/* AI Status Indicator */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                 {isAiSpeaking ? (
                     <div className="flex items-center gap-2 bg-blue-600/80 backdrop-blur-md px-4 py-2 rounded-full border border-blue-400/50 animate-in fade-in slide-in-from-bottom-2">
                        <div className="flex gap-1 items-end h-4">
                            <span className="w-1 bg-white animate-[bounce_1s_infinite] h-2"></span>
                            <span className="w-1 bg-white animate-[bounce_1.2s_infinite] h-4"></span>
                            <span className="w-1 bg-white animate-[bounce_0.8s_infinite] h-3"></span>
                        </div>
                        <span className="text-xs font-bold text-white uppercase tracking-widest">Processing Object</span>
                     </div>
                 ) : (
                     <div className="bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
                        <span className="text-[10px] text-gray-300 uppercase tracking-widest animate-pulse">Scanning...</span>
                     </div>
                 )}
            </div>
        </div>
      )}
      
      <style>{`
        @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};
