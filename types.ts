
export interface Scene {
  id: string;
  label: string;
  narration: string;
  visualPrompt: string;
  durationSeconds: number;
  audioBlob?: string; // base64
  videoUrl?: string;
}

export interface PresentationData {
  title: string;
  scenes: Scene[];
}

export interface InputMedia {
  data: string; // base64
  mimeType: string;
  fileName: string;
}

export interface FreeTierAPI {
  id: string;
  name: string;
  description: string;
  url: string;
  isExhausted: boolean;
}

export interface SearchResult {
  apis: FreeTierAPI[];
  sources: { title: string; uri: string }[];
}

export enum AppState {
  IDLE = 'IDLE',
  PLANNING = 'PLANNING',
  GENERATING_VIDEO = 'GENERATING_VIDEO',
  GENERATING_AUDIO = 'GENERATING_AUDIO',
  PLAYING = 'PLAYING',
  DISCOVERING = 'DISCOVERING',
  ERROR = 'ERROR'
}
