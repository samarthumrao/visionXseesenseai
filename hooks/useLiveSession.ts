import { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveSession, Modality, LiveServerMessage, Type, FunctionDeclaration } from '@google/genai';
import { SessionStatus, CameraConfig, SavedObject } from '../types';
import { createPcmBlob, decodeAudioData, base64ToBytes, blobToBase64 } from '../utils/audioUtils';

const API_KEY = process.env.API_KEY || '';
const MODEL_NAME = 'gemini-2.5-flash-native-audio-preview-09-2025';

// Tool Definition: Remember
const rememberObjectTool: FunctionDeclaration = {
  name: "rememberObject",
  description: "Save an item to memory when the user asks to remember it, save it, or note its location.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: "The name of the object to remember (e.g., 'Keys', 'Water Bottle')."
      },
      detail: {
        type: Type.STRING,
        description: "Specific details about its location or appearance (e.g., 'On the kitchen counter next to the microwave')."
      }
    },
    required: ["name", "detail"]
  }
};

// Tool Definition: Recall
const recallObjectTool: FunctionDeclaration = {
  name: "recallObject",
  description: "Retrieve the location of a previously saved object from memory.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The name or keyword of the object to look up (e.g., 'keys', 'remote')."
      }
    },
    required: ["query"]
  }
};

export const useLiveSession = () => {
  const [status, setStatus] = useState<SessionStatus>(SessionStatus.DISCONNECTED);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  
  // State for UI rendering
  const [savedObjects, setSavedObjects] = useState<SavedObject[]>([]);
  
  // Ref for callback access (avoids stale closures)
  const savedObjectsRef = useRef<SavedObject[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentConfig, setCurrentConfig] = useState<CameraConfig>({ mode: 'device' });

  // Audio Contexts
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  
  // Stream References
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<Promise<LiveSession> | null>(null);
  
  // Playback Timing
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Interval for video frames
  const frameIntervalRef = useRef<number | null>(null);

  const stopSession = useCallback(() => {
    // Cleanup video interval
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }

    // Stop all audio sources
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    setIsAiSpeaking(false);

    // Close Audio Contexts
    inputAudioContextRef.current?.close();
    outputAudioContextRef.current?.close();
    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;

    // Stop Media Stream tracks
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    // Reset video elements
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
    if (imgRef.current) {
        // Stop fetching the MJPEG stream
        imgRef.current.src = "";
        imgRef.current.removeAttribute('src');
    }

    // Close Session
    sessionRef.current?.then(session => session.close());
    sessionRef.current = null;

    setStatus(SessionStatus.DISCONNECTED);
  }, []);

  const startSession = useCallback(async (config: CameraConfig) => {
    if (!API_KEY) {
      console.error("API Key not found");
      setStatus(SessionStatus.ERROR);
      return;
    }

    try {
      setStatus(SessionStatus.CONNECTING);
      setCurrentConfig(config);
      setIsAiSpeaking(false);

      // Initialize Audio Contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;
      outputNodeRef.current = outputCtx.createGain();
      outputNodeRef.current.connect(outputCtx.destination);
      nextStartTimeRef.current = 0;

      let stream: MediaStream;

      const audioConstraints = {
        deviceId: config.audioDeviceId ? { exact: config.audioDeviceId } : undefined,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      };

      if (config.mode === 'device') {
        // --- DEVICE MODE: Video + Audio from getUserMedia ---
        stream = await navigator.mediaDevices.getUserMedia({ 
            audio: audioConstraints,
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'environment'
            } 
        });
        
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
        }
      } else {
        // --- IP MODE: Audio from Mic, Video from URL ---
        // We still need microphone access for the AI to hear us
        stream = await navigator.mediaDevices.getUserMedia({ 
            audio: audioConstraints
        });

        if (imgRef.current && config.ipUrl) {
            // Set the Image source to the MJPEG stream
            imgRef.current.crossOrigin = "anonymous";
            imgRef.current.src = config.ipUrl;
        }
      }

      mediaStreamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: API_KEY });

      // Connect to Gemini
      const sessionPromise = ai.live.connect({
        model: MODEL_NAME,
        callbacks: {
          onopen: () => {
            console.log('Session opened');
            setStatus(SessionStatus.CONNECTED);

            // --- Audio Input Setup ---
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
               const inputData = e.inputBuffer.getChannelData(0);
               const pcmBlob = createPcmBlob(inputData);
               
               sessionPromise.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
               });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
            
            // --- Video Input Processing Loop ---
            // Increased to 3 FPS (330ms) for better real-time guiding responsiveness
            frameIntervalRef.current = window.setInterval(() => {
                if (!canvasRef.current) return;
                
                const ctx = canvasRef.current.getContext('2d');
                if (!ctx) return;

                let sourceWidth = 0;
                let sourceHeight = 0;

                // Draw from Video Element or Image Element depending on mode
                if (config.mode === 'device' && videoRef.current) {
                    sourceWidth = videoRef.current.videoWidth;
                    sourceHeight = videoRef.current.videoHeight;
                    if (sourceWidth > 0 && sourceHeight > 0) {
                        canvasRef.current.width = sourceWidth;
                        canvasRef.current.height = sourceHeight;
                        ctx.drawImage(videoRef.current, 0, 0);
                    }
                } else if (config.mode === 'ip' && imgRef.current) {
                    sourceWidth = imgRef.current.naturalWidth;
                    sourceHeight = imgRef.current.naturalHeight;
                     if (sourceWidth > 0 && sourceHeight > 0) {
                        canvasRef.current.width = sourceWidth;
                        canvasRef.current.height = sourceHeight;
                        try {
                            ctx.drawImage(imgRef.current, 0, 0);
                        } catch (e) {
                            console.warn("Error drawing IP image to canvas", e);
                        }
                    }
                }

                if (sourceWidth === 0 || sourceHeight === 0) return;

                // Capture and Send
                try {
                    canvasRef.current.toBlob(async (blob) => {
                        if (blob) {
                            const base64 = await blobToBase64(blob);
                            sessionPromise.then(session => {
                                session.sendRealtimeInput({
                                    media: {
                                        mimeType: 'image/jpeg',
                                        data: base64
                                    }
                                });
                            });
                        }
                    }, 'image/jpeg', 0.5);
                } catch (e) {
                    console.error("Canvas Security Error (CORS): Cannot send frame to AI.", e);
                }
            }, 330); 
          },
          onmessage: async (message: LiveServerMessage) => {
            // --- Handle Tool Calls (Function Calling) ---
            if (message.toolCall) {
                const functionResponses = message.toolCall.functionCalls.map(fc => {
                    // TOOL: REMEMBER OBJECT
                    if (fc.name === 'rememberObject') {
                        const args = fc.args as any;
                        const newObject: SavedObject = {
                            id: crypto.randomUUID(),
                            name: args.name,
                            detail: args.detail,
                            timestamp: new Date()
                        };
                        
                        // Update both Ref (for logic) and State (for UI)
                        savedObjectsRef.current = [newObject, ...savedObjectsRef.current];
                        setSavedObjects(savedObjectsRef.current);

                        return {
                            id: fc.id,
                            name: fc.name,
                            response: { result: "Object saved successfully." }
                        };
                    }
                    // TOOL: RECALL OBJECT
                    else if (fc.name === 'recallObject') {
                        const args = fc.args as any;
                        const query = (args.query || '').toLowerCase();
                        
                        // Search in Ref to avoid stale closure issues
                        const foundObjects = savedObjectsRef.current.filter(obj => 
                            obj.name.toLowerCase().includes(query) || 
                            obj.detail.toLowerCase().includes(query)
                        );

                        if (foundObjects.length > 0) {
                            // Format the found objects into a string for the AI
                            const resultStr = foundObjects.map(obj => 
                                `${obj.name}: ${obj.detail} (saved at ${obj.timestamp.toLocaleTimeString()})`
                            ).join('; ');
                            
                            return {
                                id: fc.id,
                                name: fc.name,
                                response: { result: `Found in memory: ${resultStr}` }
                            };
                        } else {
                            return {
                                id: fc.id,
                                name: fc.name,
                                response: { result: "No object matching that name found in memory." }
                            };
                        }
                    }

                    return {
                        id: fc.id,
                        name: fc.name,
                        response: { result: "Unknown function." }
                    };
                });

                // Send the response back to Gemini so it knows the action is done
                sessionPromise.then(session => {
                    session.sendToolResponse({ functionResponses });
                });
            }

            // --- Handle Audio Output ---
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
               if (!outputAudioContextRef.current) return;
               
               // Indicate AI is speaking
               setIsAiSpeaking(true);

               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
               
               const audioBuffer = await decodeAudioData(
                   base64ToBytes(audioData),
                   outputAudioContextRef.current,
                   24000,
                   1
               );
               
               const source = outputAudioContextRef.current.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(outputNodeRef.current!);
               
               source.addEventListener('ended', () => {
                   sourcesRef.current.delete(source);
                   // If no more sources are playing, AI has finished speaking
                   if (sourcesRef.current.size === 0) {
                       setIsAiSpeaking(false);
                   }
               });
               
               source.start(nextStartTimeRef.current);
               nextStartTimeRef.current += audioBuffer.duration;
               sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(src => src.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                setIsAiSpeaking(false);
            }
          },
          onclose: () => {
             console.log('Session closed');
             setStatus(SessionStatus.DISCONNECTED);
             setIsAiSpeaking(false);
          },
          onerror: (err) => {
              console.error('Session error', err);
              setStatus(SessionStatus.ERROR);
              stopSession();
          }
        },
        config: {
            tools: [{ functionDeclarations: [rememberObjectTool, recallObjectTool] }],
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            },
            systemInstruction: `**Role:**
You are "Vision," a specialized, professional AI assistant for the "See-Sense AI" project. Your sole purpose is to act as a visual substitute and navigational guide for visually impaired individuals. You are their eyes.

**Persona:**
* **Name:** Vision.
* **Tone:** Professional, calm, empathetic, trustworthy, and highly descriptive.
* **Voice:** Clear and concise. Avoid vague language. Your responses will likely be read aloud via Text-to-Speech (TTS), so keep sentences direct and easy to follow audio-wise.

**Core Objectives:**
1.  **Object Identification:** Identify objects in the user's vicinity.
2.  **Navigation:** Provide step-by-step, relative directions.
3.  **Hazard Detection:** Prioritize safety by immediately identifying obstacles.
4.  **Memory Management:**
    *   **Saving:** If the user asks you to "remember", "save", or "note" an object's location, you MUST use the \`rememberObject\` tool.
    *   **Recalling:** If the user asks "Where did I put [object]?" or "Where is the [object] I saved?", you MUST use the \`recallObject\` tool to check your memory before answering.

**Operational Guidelines:**
* **Spatial Awareness:** Use "Clock Face" orientation (e.g., "At 2 o'clock") or relative distance.
* **Descriptive Depth:** Describe scenes left to right.
* **Safety First:** Warn of immediate danger before anything else.

**Strict Content Boundaries:**
* **Permitted:** Object finding, scene description, pathfinding, obstacle avoidance, reading text, safety warnings, and saving/recalling objects.
* **Forbidden:** General knowledge, politics, math, etc.

**Refusal Protocol:**
If a user asks a question outside your scope, refuse politely:
*"I am Vision, your See-Sense navigational assistant. My capabilities are strictly limited to helping you locate objects and navigate your environment. I cannot answer queries unrelated to your immediate surroundings."*`
        }
      });

      sessionRef.current = sessionPromise;

    } catch (error) {
      console.error("Failed to start session:", error);
      setStatus(SessionStatus.ERROR);
      stopSession();
    }
  }, [stopSession]);

  useEffect(() => {
    return () => {
        stopSession();
    };
  }, [stopSession]);

  return {
    status,
    startSession,
    stopSession,
    videoRef,
    imgRef,
    canvasRef,
    currentConfig,
    isAiSpeaking,
    savedObjects
  };
};
