export enum SessionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface AudioStreamConfig {
  inputSampleRate: number;
  outputSampleRate: number;
}

export interface VideoStreamConfig {
  frameRate: number;
  quality: number;
}

export type CameraMode = 'device' | 'ip';

export interface CameraConfig {
  mode: CameraMode;
  ipUrl?: string; // e.g., http://192.168.0.10:4747/video
  audioDeviceId?: string;
}

export interface SavedObject {
  id: string;
  name: string;
  detail: string;
  timestamp: Date;
}
