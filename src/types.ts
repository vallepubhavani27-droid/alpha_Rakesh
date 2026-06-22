export interface MediaItem {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'image';
  url: string;
  thumbnailUrl?: string;
  duration: number; // in seconds
  size: string; // e.g., "12.4 MB"
}

export interface TimelineClip {
  id: string;
  trackId: 'text' | 'video' | 'overlay' | 'audio' | 'music';
  mediaId?: string; // Reference to MediaItem if appropriate
  name: string;
  url?: string; // Pointing to source media
  start: number; // Start offset on the timeline in seconds
  duration: number; // Duration of the clip in seconds
  sourceStart: number; // Offset within the source clip (for trimming)
  
  // Transform & Properties (used if active clip is selected)
  scale: number; // e.g., 100
  x: number; // Translate X
  y: number; // Translate Y
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  opacity: number; // e.g., 100
  speed: number; // e.g., 1.0
  volume: number; // e.g., 100
  blendMode: 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten';
  
  // Adjustments & Effects
  brightness: number; // e.g., 100
  contrast: number; // e.g., 100
  saturation: number; // e.g., 100
  blur: number; // e.g., 0
  stabilization: boolean;
  lensCorrection: boolean;
  colorFilter: string; // "none" | "warm" | "cool" | "cinematic" | "mono"
  
  // Waveform styling (only for audio/music)
  waveformPoints?: number[];
  
  // Captions specific
  captionText?: string;
  textSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  textWeight?: 'normal' | 'semibold' | 'bold' | 'extrabold';
  textFont?: 'sans' | 'mono' | 'serif' | 'display';
  textColor?: string;
  textBgColor?: string;

  // Aspect ratio mapping (e.g. 16:9 or 9:16 vertical)
  aspectRatio?: '16:9' | '9:16';

  // AI Lip Sync Talking Character Custom Fields
  isTalkingCharacter?: boolean;
  talkingText?: string;
  talkingAudioUrl?: string;
  characterImageUrl?: string;
  mouthX?: number;
  mouthY?: number;
  mouthScale?: number;
}

export interface ProjectSettings {
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5' | '21:9';
  defaultDuration: number; // in seconds
  defaultFrameRate: number; // 24, 30, 60
  backgroundColor: string;
  previewAnimation: boolean;
  tooltips: boolean;
  rippleDelete: boolean;
  autoAdjustClips: boolean;
}

export interface ScriptResponse {
  title: string;
  sections: Array<{
    scene: string;
    narration: string;
    caption: string;
    duration: number;
  }>;
}

export interface ExportConfig {
  format: 'mp4' | 'mov' | 'webm' | 'gif';
  resolution: '480p' | '720p' | '1080p' | '4K';
  frameRate: 24 | 30 | 60;
  quality: 'low' | 'medium' | 'high' | 'custom';
  exportAudio: boolean;
  exportCaptions: boolean;
  hardwareAcceleration: boolean;
  fileName: string;
}
