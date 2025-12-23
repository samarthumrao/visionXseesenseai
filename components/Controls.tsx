import React, { useState, useEffect } from 'react';
import { SessionStatus, CameraMode, CameraConfig } from '../types';
import { Power, Settings, Smartphone, Camera, Mic } from 'lucide-react';

interface ControlsProps {
  status: SessionStatus;
  onStart: (config: CameraConfig) => void;
  onStop: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ status, onStart, onStop }) => {
  const isConnected = status === SessionStatus.CONNECTED;
  const isConnecting = status === SessionStatus.CONNECTING;

  // Settings State
  const [mode, setMode] = useState<CameraMode>('device');
  const [ipAddress, setIpAddress] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState<string>('');

  // Fetch audio devices when settings open
  useEffect(() => {
    if (showSettings) {
      const getDevices = async () => {
        try {
          // Request permission first to ensure we get labels if possible, 
          // though usually this happens on start. We can try enumerating directly.
          const devices = await navigator.mediaDevices.enumerateDevices();
          const inputs = devices.filter(d => d.kind === 'audioinput');
          setAudioDevices(inputs);
          
          // Default to first device if none selected
          if (!selectedAudioDeviceId && inputs.length > 0) {
            // Check for 'default' device or take the first one
            const defaultDevice = inputs.find(d => d.deviceId === 'default');
            setSelectedAudioDeviceId(defaultDevice ? defaultDevice.deviceId : inputs[0].deviceId);
          }
        } catch (e) {
          console.error("Error fetching audio devices:", e);
        }
      };
      getDevices();
    }
  }, [showSettings, selectedAudioDeviceId]);

  const handleStart = () => {
    let finalUrl = '';
    if (mode === 'ip') {
        // Basic validation and formatting for DroidCam
        let cleanIp = ipAddress.trim();
        if (!cleanIp) return alert("Please enter the DroidCam IP address.");
        
        // If user enters just IP (192.168.1.5), assume default port and video path
        if (!cleanIp.startsWith('http')) {
            cleanIp = `http://${cleanIp}`;
        }
        // If no port specified, maybe warn, but let's assume user might paste full url
        // Typical DroidCam: http://192.168.0.x:4747/video
        if (!cleanIp.includes(':') && cleanIp.split('.').length === 4) {
             cleanIp = `${cleanIp}:4747`;
        }
        if (!cleanIp.endsWith('/video') && !cleanIp.endsWith('/mjpegfeed')) {
            cleanIp = `${cleanIp}/video`;
        }
        finalUrl = cleanIp;
    }

    onStart({
        mode,
        ipUrl: finalUrl,
        audioDeviceId: selectedAudioDeviceId
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto">
      {status === SessionStatus.ERROR && (
        <div className="text-red-400 bg-red-900/20 border border-red-800 p-4 rounded-lg text-center w-full text-sm">
          Connection Error. Check API Key, Camera Permissions, or DroidCam IP/CORS settings.
        </div>
      )}

      {/* Connection Controls */}
      {!isConnected && !isConnecting ? (
        <div className="flex flex-col items-center gap-6 w-full">
            
            {/* Settings Toggle */}
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className="text-gray-400 hover:text-blue-400 flex items-center gap-2 text-sm font-medium transition-colors"
            >
                <Settings className="w-4 h-4" />
                {showSettings ? 'Hide Settings' : 'Configure Camera & Audio'}
            </button>

            {/* Config Panel */}
            {showSettings && (
                <div className="w-full bg-gray-900/80 p-4 rounded-xl border border-gray-700 space-y-4 animate-in fade-in slide-in-from-top-2">
                    
                    {/* Camera Mode Selection */}
                    <div className="grid grid-cols-2 gap-2 p-1 bg-black rounded-lg">
                        <button
                            onClick={() => setMode('device')}
                            className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${mode === 'device' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Camera className="w-4 h-4" />
                            Device Cam
                        </button>
                        <button
                            onClick={() => setMode('ip')}
                            className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${mode === 'ip' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Smartphone className="w-4 h-4" />
                            DroidCam
                        </button>
                    </div>

                    {mode === 'ip' && (
                        <div className="space-y-2">
                            <label className="text-xs text-gray-400 ml-1">DroidCam IP Address</label>
                            <input 
                                type="text" 
                                placeholder="e.g. 192.168.0.5"
                                value={ipAddress}
                                onChange={(e) => setIpAddress(e.target.value)}
                                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <p className="text-[10px] text-gray-500 leading-tight">
                                Ensure DroidCam is running on your phone.
                            </p>
                        </div>
                    )}

                    {/* Microphone Selection */}
                    <div className="space-y-2 pt-2 border-t border-gray-800">
                      <div className="flex items-center gap-2 text-gray-400 ml-1">
                        <Mic className="w-3 h-3" />
                        <label className="text-xs">Microphone</label>
                      </div>
                      
                      {audioDevices.length > 0 ? (
                        <select
                          value={selectedAudioDeviceId}
                          onChange={(e) => setSelectedAudioDeviceId(e.target.value)}
                          className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                        >
                          {audioDevices.map((device) => (
                            <option key={device.deviceId} value={device.deviceId}>
                              {device.label || `Microphone ${device.deviceId.slice(0, 5)}...`}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-[10px] text-gray-500 italic">
                          No microphones found or permission not granted.
                        </p>
                      )}
                    </div>
                </div>
            )}

            <button
                onClick={handleStart}
                className="group relative flex items-center justify-center w-24 h-24 rounded-full bg-blue-600 hover:bg-blue-500 transition-all duration-300 shadow-lg shadow-blue-900/50 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-400"
                aria-label="Start Assistant"
            >
                <Power className="w-10 h-10 text-white group-hover:text-blue-50 transition-colors" />
                <span className="absolute -bottom-10 text-blue-300 font-semibold tracking-wide">START</span>
            </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-8">
           <div className="flex items-center gap-8">
            <div className="flex flex-col items-center gap-2">
                <button
                onClick={onStop}
                className="flex items-center justify-center w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 transition-all shadow-lg shadow-red-900/50 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-400"
                aria-label="Stop Assistant"
                >
                <Power className="w-8 h-8 text-white" />
                </button>
                <span className="text-sm font-medium text-red-300">STOP</span>
            </div>
          </div>
          
          <div className="text-center space-y-2">
            <p className="text-xl font-bold text-white animate-pulse">
                {isConnecting ? 'Connecting...' : 'Analyzing Real-time Feed'}
            </p>
            <p className="text-gray-400 text-sm max-w-xs mx-auto">
               {mode === 'ip' ? 'Receiving video from DroidCam...' : 'Using local camera feed.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
