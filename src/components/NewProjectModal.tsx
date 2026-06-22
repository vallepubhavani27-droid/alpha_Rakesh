import React from 'react';
import { X, Film, Video, Sparkles, Tv, Smartphone, Layers, CheckCircle2 } from 'lucide-react';
import { TimelineClip, ProjectSettings } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (presetClips: TimelineClip[], newSettings: Partial<ProjectSettings>) => void;
}

const DEMO_AI_CLIPS: TimelineClip[] = [
  {
    id: 'demo-text-1',
    trackId: 'text',
    name: 'WELCOME TO ALPHA AI',
    captionText: 'WELCOME TO ALPHA AI',
    start: 0,
    duration: 5,
    sourceStart: 0,
    scale: 120, x: 0, y: -45, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    aspectRatio: '9:16'
  },
  {
    id: 'demo-text-2',
    trackId: 'text',
    name: 'AUTO CAPTIONS SYNC',
    captionText: 'AUTO CAPTIONS SYNC',
    start: 5.5,
    duration: 4.5,
    sourceStart: 0,
    scale: 120, x: 0, y: -45, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    aspectRatio: '9:16'
  },
  {
    id: 'demo-text-3',
    trackId: 'text',
    name: 'AUTO BEAT TRIM COMPACT',
    captionText: 'AUTO BEAT TRIM COMPACT',
    start: 11,
    duration: 9,
    sourceStart: 0,
    scale: 120, x: 0, y: -45, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    aspectRatio: '9:16'
  },
  {
    id: 'demo-vid-1',
    trackId: 'video',
    name: 'Teal Forest Corridor Vertical',
    mediaId: 'stock-vid-2',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    start: 0,
    duration: 10,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    aspectRatio: '9:16',
    waveformPoints: [0.8, 0.4, 0.9, 0.3, 0.7, 0.6, 0.8, 0.5]
  },
  {
    id: 'demo-vid-2',
    trackId: 'video',
    name: 'Cyberpunk City Glow Vertical',
    mediaId: 'stock-vid-4',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    start: 10,
    duration: 10,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    aspectRatio: '9:16',
    waveformPoints: [0.4, 0.6, 0.5, 0.7, 0.8, 0.5, 0.4, 0.3]
  },
  {
    id: 'demo-aud-1',
    trackId: 'audio',
    name: 'Narrator Dialogue.wav',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    start: 0,
    duration: 20,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'demo-music-1',
    trackId: 'music',
    name: 'Inspiring Synth Loop.mp3',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    start: 0,
    duration: 20,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 65, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  }
];

export default function NewProjectModal({ isOpen, onClose, onCreateProject }: NewProjectModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md">
      <div className="w-[620px] rounded-xl border border-purple-500/25 bg-[#080911] text-slate-100 shadow-2xl overflow-hidden shadow-purple-900/15">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-purple-500/10 bg-[#05060b]">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-purple-400 animate-pulse" />
            <span className="font-extrabold text-sm uppercase tracking-widest text-slate-100 font-mono">Create New Project</span>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-white/5 hover:text-white transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contents Grid */}
        <div className="p-6 space-y-6">
          <div className="text-center">
            <h3 className="text-sm font-bold text-slate-200">Select Project Template Format</h3>
            <p className="text-[10.5px] text-slate-400 mt-1">Configure project dimensions and preset timelines to streamline your video building pipeline</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            
            {/* 16:9 Youtube */}
            <button
              onClick={() => {
                onCreateProject([], { aspectRatio: '16:9', backgroundColor: '#000000' });
                onClose();
              }}
              className="flex flex-col items-center justify-between p-4 rounded-xl border border-purple-500/10 bg-[#05060b]/40 hover:bg-purple-950/15 hover:border-purple-500/35 transition text-center space-y-3 cursor-pointer group"
            >
              <div className="bg-purple-500/5 group-hover:bg-purple-500/10 p-3 rounded-lg border border-purple-500/5">
                <Tv className="h-6 w-6 text-purple-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-200">YouTube Landscape</div>
                <div className="text-[9px] text-slate-500 mt-0.5 font-mono">16:9 Widescreen</div>
              </div>
              <div className="text-[9px] text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-white/5">
                Empty Canvas
              </div>
            </button>

            {/* 9:16 Mobile Shorts */}
            <button
              onClick={() => {
                onCreateProject([], { aspectRatio: '9:16', backgroundColor: '#020202' });
                onClose();
              }}
              className="flex flex-col items-center justify-between p-4 rounded-xl border border-purple-500/10 bg-[#05060b]/40 hover:bg-purple-950/15 hover:border-purple-500/35 transition text-center space-y-3 cursor-pointer group"
            >
              <div className="bg-indigo-500/5 group-hover:bg-indigo-500/10 p-3 rounded-lg border border-indigo-500/5">
                <Smartphone className="h-6 w-6 text-indigo-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-200">TikTok & Shorts</div>
                <div className="text-[9px] text-slate-500 mt-0.5 font-mono">9:16 Vertical Video</div>
              </div>
              <div className="text-[9px] text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-white/5">
                Empty Canvas
              </div>
            </button>

            {/* AI Pro Walkthrough Presets */}
            <button
              onClick={() => {
                onCreateProject(DEMO_AI_CLIPS, { aspectRatio: '9:16', backgroundColor: '#030308' });
                onClose();
              }}
              className="flex flex-col items-center justify-between p-4 rounded-xl border-2 border-purple-500 bg-purple-950/10 hover:bg-purple-950/20 transition text-center space-y-3 cursor-pointer relative group"
            >
              <div className="absolute -top-2 px-2 py-0.5 rounded bg-purple-600 text-[8px] font-bold text-white uppercase tracking-widest shadow">
                Highly Recommended
              </div>
              <div className="bg-purple-600/10 group-hover:bg-purple-600/20 p-3 rounded-lg border border-purple-500/20">
                <Sparkles className="h-6 w-6 text-purple-400 animate-pulse" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-purple-300">AI Pilot Demo Presets</div>
                <div className="text-[9px] text-slate-400 mt-0.5 font-mono">9:16 Smart Vertical</div>
              </div>
              <div className="text-[9px] text-purple-200 bg-purple-900/50 px-2 py-0.5 rounded border border-purple-500/30 flex items-center gap-1 font-semibold uppercase tracking-wider">
                <CheckCircle2 className="h-2.5 w-2.5 text-purple-400" /> Preloaded AI Demo
              </div>
            </button>

          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 bg-[#05060b] border-t border-purple-500/10">
          <button
            onClick={onClose}
            className="rounded-lg border border-purple-500/20 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}
