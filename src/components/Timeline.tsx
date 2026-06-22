import React, { useRef, useState, useEffect } from 'react';
import { TimelineClip } from '../types';
import { 
  Play, Volume2, VolumeX, Eye, EyeOff, Lock, Unlock, Crop, RotateCcw, RotateCw, 
  Trash2, Copy, Sparkles, Sliders, Scissors, Move, ChevronRight, ChevronDown, 
  Type, Film, Layers, FileAudio, Music, Undo, Redo, Rotate3d, Plus
} from 'lucide-react';

interface TimelineProps {
  clips: TimelineClip[];
  selectedClipId: string | null;
  onSelectClip: (clipId: string | null) => void;
  playheadPosition: number;
  onPlayheadChange: (pos: number) => void;
  onClipsChange: (clips: TimelineClip[]) => void;
  timelineDuration: number;
  height?: number;
}

interface AudioLevelLaneProps {
  isActive: boolean;
  channel: 'L' | 'R';
}

function AudioLevelLane({ isActive, channel }: AudioLevelLaneProps) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setLevel(0);
      return;
    }

    let animationId: number;
    let lastTime = 0;

    const updateMeter = (timestamp: number) => {
      if (timestamp - lastTime > 60) {
        lastTime = timestamp;
        const base = channel === 'L' ? 68 : 64;
        const noise = (Math.random() - 0.5) * 35;
        const targetValue = Math.max(5, Math.min(95, base + noise));
        
        setLevel(prev => {
          const diff = targetValue - prev;
          return prev + diff * 0.45;
        });
      }
      animationId = requestAnimationFrame(updateMeter);
    };

    animationId = requestAnimationFrame(updateMeter);
    return () => cancelAnimationFrame(animationId);
  }, [isActive, channel]);

  return (
    <div className="w-[8px] h-full bg-[#08090d] rounded-full overflow-hidden flex flex-col justify-end relative border border-slate-900/40 shadow-inner">
      <div 
        className="w-full rounded-full transition-all duration-75 flex flex-col justify-end"
        style={{ 
          height: `${level}%`,
          background: 'linear-gradient(to top, #22c55e 0%, #a3e635 60%, #eab308 85%, #ef4444 100%)'
        }}
      />
    </div>
  );
}

export default function Timeline({
  clips,
  selectedClipId,
  onSelectClip,
  playheadPosition,
  onPlayheadChange,
  onClipsChange,
  timelineDuration,
  height
}: TimelineProps) {
  const rulerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [zoomFactor, setZoomFactor] = useState(1);
  const [trackLocks, setTrackLocks] = useState<Record<string, boolean>>({});
  const [trackVis, setTrackVis] = useState<Record<string, boolean>>({
    text: true, video: true, overlay: true, audio: true, music: true
  });
  const [trackMutes, setTrackMutes] = useState<Record<string, boolean>>({});

  // Dynamic tracks/layers list state with local persistence
  const [activeTracks, setActiveTracks] = useState<Array<{ id: string; label: string; style: string; color: string; type: 'text' | 'video' | 'overlay' | 'audio' | 'music' }>>(() => {
    const saved = localStorage.getItem('alpha_saved_tracks');
    return saved ? JSON.parse(saved) : [
      { id: 'text', label: 'Text', style: 'border-purple-500/10 hover:bg-purple-950/5', color: 'bg-purple-600/20', type: 'text' },
      { id: 'video', label: 'Video', style: 'border-[#1a1c2e] hover:bg-[#101222]/10', color: 'bg-[#181a2e]/30', type: 'video' },
      { id: 'overlay', label: 'Overlay', style: 'border-emerald-500/10 hover:bg-emerald-950/5', color: 'bg-emerald-600/20', type: 'overlay' },
      { id: 'audio', label: 'Audio', style: 'border-teal-500/10 hover:bg-teal-950/5', color: 'bg-teal-600/20', type: 'audio' },
      { id: 'music', label: 'Music', style: 'border-blue-500/10 hover:bg-blue-950/5', color: 'bg-blue-600/20', type: 'music' }
    ];
  });

  const saveTracks = (newTracks: typeof activeTracks) => {
    setActiveTracks(newTracks);
    localStorage.setItem('alpha_saved_tracks', JSON.stringify(newTracks));
  };

  const handleAddTrack = (type: 'text' | 'video' | 'overlay' | 'audio' | 'music') => {
    const typeCount = activeTracks.filter(t => t.type === type).length;
    const label = `${type.charAt(0).toUpperCase() + type.slice(1)}${typeCount > 0 ? ` ${typeCount + 1}` : ''}`;
    const newTrackId = `${type}_${Date.now()}`;
    const styleMap = {
      text: 'border-purple-500/10 hover:bg-purple-950/5',
      video: 'border-[#1a1c2e] hover:bg-[#101222]/10',
      overlay: 'border-emerald-500/10 hover:bg-emerald-950/5',
      audio: 'border-teal-500/10 hover:bg-teal-950/5',
      music: 'border-blue-500/10 hover:bg-blue-950/5'
    };
    const colorMap = {
      text: 'bg-purple-600/20',
      video: 'bg-[#181a2e]/30',
      overlay: 'bg-emerald-600/20',
      audio: 'bg-teal-600/20',
      music: 'bg-blue-600/20'
    };
    const newTrack = {
      id: newTrackId,
      label,
      style: styleMap[type],
      color: colorMap[type],
      type
    };
    saveTracks([...activeTracks, newTrack]);
  };

  const handleDeleteTrack = (trackId: string) => {
    if (activeTracks.length <= 1) {
      alert("You need to keep at least 1 track layer.");
      return;
    }
    if (window.confirm(`Are you sure you want to delete this of layer "${activeTracks.find(t => t.id === trackId)?.label}" and all of its segments?`)) {
      const remainingTracks = activeTracks.filter(t => t.id !== trackId);
      saveTracks(remainingTracks);
      // Delete any associated clips
      const remainingClips = clips.filter(c => c.trackId !== trackId);
      onClipsChange(remainingClips);
      if (selectedClipId) {
        const selClip = clips.find(c => c.id === selectedClipId);
        if (selClip && selClip.trackId === trackId) {
          onSelectClip(null);
        }
      }
    }
  };

  // Helper to scroll timeline smoothly left/right
  const handleScrollTimeline = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Track drag state
  const [draggingClip, setDraggingClip] = useState<{ id: string; originalStart: number; dragStartPos: number } | null>(null);
  const [resizingClip, setResizingClip] = useState<{ id: string; edge: 'left' | 'right'; originalStart: number; originalDuration: number; dragStartPos: number } | null>(null);

  const secPixelWidth = 15 * zoomFactor;

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickedSec = clickX / secPixelWidth;
    onPlayheadChange(Math.max(0, parseFloat(Math.min(timelineDuration, clickedSec).toFixed(2))));
  };

  const handleRulerDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    handleRulerClick(e);
  };

  const toggleLock = (track: string) => {
    setTrackLocks(prev => ({ ...prev, [track]: !prev[track] }));
  };

  const toggleVis = (track: string) => {
    setTrackVis(prev => ({ ...prev, [track]: !prev[track] }));
  };

  const toggleMute = (track: string) => {
    setTrackMutes(prev => ({ ...prev, [track]: !prev[track] }));
  };

  // Split selected clip operation
  const handleSplitClip = () => {
    const active = clips.find(c => c.id === selectedClipId);
    if (!active) return;
    if (playheadPosition <= active.start || playheadPosition >= (active.start + active.duration)) {
      return;
    }

    const cutPoint = playheadPosition - active.start;
    const firstHalfDuration = cutPoint;
    const secondHalfDuration = active.duration - cutPoint;

    const clip1: TimelineClip = {
      ...active,
      id: `${active.id}-pt1`,
      duration: parseFloat(firstHalfDuration.toFixed(2))
    };

    const clip2: TimelineClip = {
      ...active,
      id: `${active.id}-pt2`,
      start: playheadPosition,
      duration: parseFloat(secondHalfDuration.toFixed(2)),
      sourceStart: parseFloat((active.sourceStart + cutPoint).toFixed(2))
    };

    const nextClips = clips.filter(c => c.id !== active.id).concat([clip1, clip2]);
    onClipsChange(nextClips);
    onSelectClip(clip2.id);
  };

  const handleDeleteClip = () => {
    if (!selectedClipId) return;
    onClipsChange(clips.filter(c => c.id !== selectedClipId));
    onSelectClip(null);
  };

  const handleDuplicateClip = () => {
    const active = clips.find(c => c.id === selectedClipId);
    if (!active) return;
    const duplicated: TimelineClip = {
      ...active,
      id: `${active.id}_dup_${Date.now().toString().slice(-4)}`,
      start: parseFloat((active.start + active.duration).toFixed(2)),
    };
    onClipsChange([...clips, duplicated]);
    onSelectClip(duplicated.id);
  };

  const handleMirrorClip = () => {
    const active = clips.find(c => c.id === selectedClipId);
    if (!active) return;
    onClipsChange(clips.map(c => c.id === selectedClipId ? { ...c, flipH: !c.flipH } : c));
  };

  const handleRotateClip = () => {
    const active = clips.find(c => c.id === selectedClipId);
    if (!active) return;
    const nextRot = (active.rotation + 90) % 360;
    onClipsChange(clips.map(c => c.id === selectedClipId ? { ...c, rotation: nextRot } : c));
  };

  const handleDragStart = (e: React.MouseEvent, clip: TimelineClip) => {
    if (trackLocks[clip.trackId]) return;
    e.stopPropagation();
    setDraggingClip({
      id: clip.id,
      originalStart: clip.start,
      dragStartPos: e.clientX,
    });
    onSelectClip(clip.id);
  };

  const handleResizeStart = (e: React.MouseEvent, clip: TimelineClip, edge: 'left' | 'right') => {
    if (trackLocks[clip.trackId]) return;
    e.stopPropagation();
    e.preventDefault();
    setResizingClip({
      id: clip.id,
      edge,
      originalStart: clip.start,
      originalDuration: clip.duration,
      dragStartPos: e.clientX,
    });
    onSelectClip(clip.id);
  };

  const handleDragMove = (e: MouseEvent) => {
    if (resizingClip) {
      const distancePixels = e.clientX - resizingClip.dragStartPos;
      const secondsShift = distancePixels / secPixelWidth;

      if (resizingClip.edge === 'right') {
        const newDuration = Math.max(0.2, resizingClip.originalDuration + secondsShift);
        onClipsChange(clips.map(c => {
          if (c.id === resizingClip.id) {
            return { ...c, duration: parseFloat(newDuration.toFixed(2)) };
          }
          return c;
        }));
      } else {
        // left edge resize
        let newStart = resizingClip.originalStart + secondsShift;
        let newDuration = resizingClip.originalDuration - secondsShift;

        if (newStart < 0) {
          newDuration = resizingClip.originalDuration + resizingClip.originalStart;
          newStart = 0;
        }
        if (newDuration < 0.2) {
          newStart = resizingClip.originalStart + resizingClip.originalDuration - 0.2;
          newDuration = 0.2;
        }

        onClipsChange(clips.map(c => {
          if (c.id === resizingClip.id) {
            return {
              ...c,
              start: parseFloat(newStart.toFixed(2)),
              duration: parseFloat(newDuration.toFixed(2))
            };
          }
          return c;
        }));
      }
      return;
    }

    if (draggingClip) {
      const distancePixels = e.clientX - draggingClip.dragStartPos;
      const secondsShift = distancePixels / secPixelWidth;
      let newStart = draggingClip.originalStart + secondsShift;

      if (newStart < 0.2) newStart = 0;
      
      if (Math.abs(newStart - playheadPosition) < 0.25) {
        newStart = playheadPosition;
      }

      onClipsChange(clips.map(c => {
        if (c.id === draggingClip.id) {
          return { ...c, start: parseFloat(Math.max(0, newStart).toFixed(2)) };
        }
        return c;
      }));
    }
  };

  const handleDragEnd = () => {
    setDraggingClip(null);
    setResizingClip(null);
  };

  useEffect(() => {
    if (draggingClip || resizingClip) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [draggingClip, resizingClip]);

  const rulerMarkers = Array.from({ length: Math.ceil(timelineDuration) + 5 }, (_, i) => i);

  // Helper to generate visual audio waveforms inside green vox or music vox
  // Takes the whole clip to dynamically adapt to its volume and speed changes in real-time
  const generateWaveformPoints = (clip: TimelineClip, count = 35) => {
    const id = clip.id;
    const sum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const speed = clip.speed ?? 1.0;
    const volume = (clip.volume ?? 100) / 100;

    return Array.from({ length: count }, (_, i) => {
      // Create a layered wave reflecting real-time physical acoustic characteristics
      // Fast playback squishes waves (higher speed density); slow stretches them out
      const adjustedIndex = i * Math.sqrt(speed);
      const wave1 = Math.sin(sum + adjustedIndex * 0.5);
      const wave2 = Math.cos(sum * 0.3 + adjustedIndex * 1.1) * 0.35;
      const wave3 = Math.sin(adjustedIndex * 2.2) * 0.15;
      
      let baseHeight = Math.abs(wave1 + wave2 + wave3) / 1.5;
      baseHeight = Math.max(0.06, baseHeight);
      
      // Volume scaling factor
      const scaledHeight = baseHeight * volume;
      
      // Clamp to high fidelity boundaries
      return Math.min(1.0, Math.max(volume > 0 ? 0.04 : 0, scaledHeight));
    });
  };

  // Check if playhead is currently inside any playing media container to activate VU meter animations
  const isPlayingMediaActive = clips.some(
    clip => (clip.trackId === 'video' || clip.trackId === 'audio' || clip.trackId === 'music') && 
    playheadPosition >= clip.start && 
    playheadPosition <= (clip.start + clip.duration)
  );

  return (
    <div style={{ height: height ? `${height}px` : undefined }} className="bg-[#04040a] border-t border-purple-500/15 flex flex-col min-h-[180px] text-xs relative select-none overflow-hidden">
      
      {/* 1. Action Header Toolbar aligned with mockup styling */}
      <div className="p-2 px-5 border-b border-purple-500/10 bg-[#06070a] flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {/* Circular Undo/Redo/Reset Actions */}
          <button className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition cursor-pointer" title="Undo change">
            <Undo className="h-3.5 w-3.5" />
          </button>
          <button className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition cursor-pointer" title="Redo change">
            <Redo className="h-3.5 w-3.5" />
          </button>
          <button className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition cursor-pointer" title="Reset/reload tracks">
            <RotateCw className="h-3.5 w-3.5" />
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1.5" />

          {/* Action tags styled exactly like screenshot labels */}
          <button
            onClick={handleSplitClip}
            disabled={!selectedClipId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#10111a] hover:bg-purple-950/35 border border-purple-500/10 text-slate-200 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            title="Split Clip at Playhead"
          >
            <Scissors className="h-3.5 w-3.5 text-purple-400" />
            <span className="text-[10px] font-semibold">Split</span>
          </button>
          
          <button
            onClick={handleDeleteClip}
            disabled={!selectedClipId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#10111a] hover:bg-red-950/20 hover:border-red-500/20 border border-slate-800/40 text-slate-200 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            title="Delete Selected Clip"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-400" />
            <span className="text-[10px] font-semibold">Delete</span>
          </button>

          <button
            onClick={handleDuplicateClip}
            disabled={!selectedClipId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#10111a] hover:bg-slate-800 border border-slate-800/40 text-slate-200 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            title="Duplicate Selected Clip"
          >
            <Copy className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-[10px] font-semibold">Duplicate</span>
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1.5" />

          <button
            onClick={handleRotateClip}
            disabled={!selectedClipId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900/50 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            title="Rotate 90 degrees"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-semibold">Rotate</span>
          </button>

          <button
            onClick={handleMirrorClip}
            disabled={!selectedClipId}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900/50 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            title="Flip horizontally"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-[10px] font-semibold">Mirror</span>
          </button>
        </div>

        {/* Navigation & Scroll arrows */}
        <div className="flex items-center gap-1.5 bg-[#030307] p-1 rounded-lg border border-purple-500/10 shrink-0">
          <span className="text-[9px] text-slate-500 font-mono pl-1 uppercase tracking-wider">Navigate:</span>
          <button
            onClick={() => handleScrollTimeline('left')}
            className="px-2 py-1 rounded bg-[#090a10] hover:bg-purple-950/45 text-purple-300 hover:text-white border border-purple-500/15 active:scale-95 transition cursor-pointer text-[10px] font-bold font-mono"
            title="Scroll Left"
          >
            ◀ Left
          </button>
          <button
            onClick={() => handleScrollTimeline('right')}
            className="px-2 py-1 rounded bg-[#090a10] hover:bg-purple-950/45 text-purple-300 hover:text-white border border-purple-500/15 active:scale-95 transition cursor-pointer text-[10px] font-bold font-mono"
            title="Scroll Right"
          >
            Right ▶
          </button>
        </div>

        {/* Right side zoom adjuster */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500 font-mono">Zoom</span>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.1}
            value={zoomFactor}
            onChange={(e) => setZoomFactor(parseFloat(e.target.value))}
            className="w-24 accent-purple-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
          />
          <button className="flex items-center gap-1 px-2.5 py-1 text-[10.5px] rounded bg-[#0d0e1b] border border-purple-500/15 text-purple-300">
            <Sliders className="h-3 w-3" /> Filters Panel
          </button>
        </div>
      </div>

      {/* 2. Main Timeline Layers and Grid Block */}
      <div className="flex-1 flex overflow-x-hidden overflow-y-auto">
        
        {/* LEFT COMPARTMENT: Tracks/Layers Headers exactly like the image */}
        <div className="w-[180px] bg-[#06070a]/95 border-r border-purple-500/10 flex flex-col shrink-0">
          {/* Tiny top row matching the ruler height of 24px */}
          <div className="h-[24px] bg-[#07080d] border-b border-purple-500/15 shrink-0 flex items-center justify-between px-2 font-mono text-[9px] font-bold text-slate-500 select-none">
            <span>LAYERS</span>
            <div className="relative group/add-layer">
              <button 
                className="flex items-center gap-[1px] text-purple-400 hover:text-purple-300 font-extrabold cursor-pointer uppercase bg-purple-950/20 px-1 rounded border border-purple-500/15 text-[8.5px]"
                title="Add track layer"
              >
                <Plus className="h-2.5 w-2.5 text-purple-400" /> Layer
              </button>
              {/* Floating dropdown overlay list of layer types */}
              <div className="hidden group-hover/add-layer:block absolute top-[18px] right-0 bg-[#090a10] border border-purple-500/20 text-slate-300 rounded shadow-xl py-1 w-[90px] text-[8.5px] font-mono font-semibold z-40 text-left">
                {(['text', 'video', 'overlay', 'audio', 'music'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => handleAddTrack(type)}
                    className="w-full text-left px-2 py-1 hover:bg-purple-900/30 hover:text-white capitalize truncate cursor-pointer"
                  >
                    + {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {activeTracks.map((track) => {
            const isLocked = trackLocks[track.id];
            const isVisible = trackVis[track.id];
            const isMuted = trackMutes[track.id];
            
            return (
              <div
                key={track.id}
                className="h-[48px] flex items-center justify-between px-3.5 border-b border-purple-500/10 hover:bg-white/[0.01] transition-colors duration-150 group relative"
              >
                {/* Track Icon and Text label */}
                <div className="flex items-center gap-2 max-w-[85px] truncate">
                  {track.type === 'text' && <Type className="h-3.5 w-3.5 text-purple-400 shrink-0" />}
                  {track.type === 'video' && <Film className="h-3.5 w-3.5 text-indigo-400 shrink-0" />}
                  {track.type === 'overlay' && <Layers className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  {track.type === 'audio' && <FileAudio className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                  {track.type === 'music' && <Music className="h-3.5 w-3.5 text-blue-400 shrink-0" />}
                  
                  <span className="font-semibold text-slate-300 text-[10px] tracking-wide truncate" title={track.label}>
                    {track.label}
                  </span>
                </div>

                 {/* Always visible responsive controllers panel */}
                 <div className="flex items-center gap-0.5 shrink-0">
                   <button
                     onClick={() => toggleVis(track.id)}
                     className={`p-0.5 rounded hover:bg-slate-900 transition cursor-pointer ${
                       !isVisible ? 'text-red-400 bg-red-950/10' : 'text-slate-500 hover:text-slate-200'
                     }`}
                     title={isVisible ? "Hide track" : "Show track"}
                   >
                     {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                   </button>
                   
                   <button
                     onClick={() => toggleLock(track.id)}
                     className={`p-0.5 rounded hover:bg-slate-900 transition cursor-pointer ${
                       isLocked ? 'text-amber-500 bg-amber-950/15' : 'text-slate-500 hover:text-slate-200'
                     }`}
                     title={isLocked ? "Unlock track" : "Lock track"}
                   >
                     {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                   </button>

                   <button
                     onClick={() => toggleMute(track.id)}
                     className={`p-0.5 rounded hover:bg-slate-900 transition cursor-pointer ${
                       isMuted ? 'text-[#ef4444] bg-[#ef4444]/15' : 'text-slate-500 hover:text-slate-100'
                     }`}
                     title={isMuted ? "Unmute track" : "Mute track"}
                   >
                     {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                   </button>

                   <button
                     onClick={() => handleDeleteTrack(track.id)}
                     className="p-0.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition cursor-pointer"
                     title="Delete this Layer"
                   >
                     <Trash2 className="h-3.5 w-3.5 text-red-500/70 hover:text-red-500" />
                   </button>
                 </div>
              </div>
            );
          })}
        </div>

        {/* MIDDLE COMPARTMENT: Ruler Timeline plus segments tracks area */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-x-auto relative flex flex-col scrollbar-thin scrollbar-thumb-purple-900/35 scrollbar-track-slate-950/10"
        >
          
          {/* Spaced out Timeline Ruler */}
          <div
            ref={rulerRef}
            onClick={handleRulerClick}
            onMouseMove={handleRulerDrag}
            className="h-[24px] bg-[#07080d] border-b border-purple-500/15 relative shrink-0 overflow-hidden cursor-ew-resize font-mono"
            style={{ width: `${(timelineDuration + 5) * secPixelWidth}px` }}
          >
            {rulerMarkers.map((sec) => {
              const isMajor = sec % 5 === 0;
              return (
                <div
                  key={sec}
                  className="absolute top-0 bottom-0 flex flex-col justify-end"
                  style={{ left: `${sec * secPixelWidth}px` }}
                >
                  {isMajor ? (
                    <>
                      <span className="text-[8.2px] text-slate-500 font-bold leading-none pl-1.5 pb-1">
                        {Math.floor(sec / 60).toString().padStart(2, '0')}:{(sec % 60).toString().padStart(2, '0')}
                      </span>
                      <div className="w-px h-2.5 bg-slate-600" />
                    </>
                  ) : (
                    <div className="w-px h-1.5 bg-slate-800" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Grid Tracks Container */}
          <div
            className="relative flex-1 bg-[#030308]/60"
            style={{ width: `${(timelineDuration + 5) * secPixelWidth}px` }}
          >
            
            {/* White/Purple Playhead Needle Indicator with Bubble pin at peak */}
            <div
              className="absolute top-0 bottom-0 w-px bg-white z-30 playhead-shadow pointer-events-none"
              style={{ left: `${playheadPosition * secPixelWidth}px` }}
            >
              <div className="absolute -top-1 -left-[5px] w-[11px] h-[11px] bg-white rounded-full border border-purple-500 flex items-center justify-center shadow-lg">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              </div>
            </div>

            {/* Render row cells exactly ordered by state activeTracks map */}
            {activeTracks.map((track) => {
              const rowClips = clips.filter(c => c.trackId === track.id);
              const isLocked = trackLocks[track.id];
              const isVisible = trackVis[track.id];
              
              return (
                <div
                  key={track.id}
                  className={`h-[48px] border-b border-purple-500/5 relative flex items-center transition-colors duration-150 ${track.style} ${
                    !isVisible ? 'opacity-30 pointer-events-none' : ''
                  }`}
                >
                  {rowClips.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
                      <span className="text-[9px] text-slate-700/60 font-medium uppercase tracking-widest font-mono">
                        Drag {track.type} assets here
                      </span>
                    </div>
                  )}

                  {rowClips.map((clip) => {
                    const isSelected = selectedClipId === clip.id;
                    
                    // Create beautiful styles and elements aligned with user given image!
                    let customClipStyle = 'border-purple-500/25 bg-purple-950/30 text-purple-100 hover:bg-purple-950/45';
                    let renderContent = null;
                    
                    if (clip.trackId.startsWith('text') || track.type === 'text') {
                      // Text block: Purple rounded pill shape button sequence
                      customClipStyle = isSelected
                        ? 'border-[#8b5cf6] bg-[#7c3aed] ring-2 ring-purple-400/50 text-white shadow-[0_0_12px_rgba(124,58,237,0.35)] font-bold'
                        : 'border-[#7c3aed]/40 bg-[#7c3aed]/75 text-purple-100 hover:bg-[#7c3aed]/90 font-bold';
                        
                      renderContent = (
                        <div className="relative z-10 flex items-center gap-1.5 text-[10.5px] font-bold px-1 uppercase tracking-wide">
                          <span className="bg-white/20 text-[9.5px] font-semibold px-1 rounded flex items-center justify-center w-4 h-4 font-mono select-none">T</span>
                          <span className="truncate">{clip.captionText || clip.name}</span>
                        </div>
                      );
                    } else if (clip.trackId.startsWith('video') || track.type === 'video') {
                      // Video segment: Landscape thumbnail frames background
                      customClipStyle = isSelected
                        ? 'border-white ring-2 ring-purple-500/40'
                        : 'border-[#1e293b]/70 hover:border-[#334155]';
                        
                      const backgroundThumbnail =
                        clip.id === 'clip-vid-1' ? 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80' : // mountain lake
                        clip.id === 'clip-vid-2' ? 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&q=80' : // forest golden
                        clip.id === 'clip-vid-3' ? 'https://images.unsplash.com/photo-1542224566-6e85f2e6772f?w=400&q=80' : // mountains
                        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80'; // water
                        
                      renderContent = (
                        <div className="absolute inset-x-0 inset-y-0 overflow-hidden rounded flex">
                          <div 
                            className="w-full h-full bg-cover bg-center brightness-[0.7] contrast-[1.15]"
                            style={{ backgroundImage: `url(${backgroundThumbnail})` }}
                          />
                          {/* Inner selected focal glow */}
                          {isSelected && <div className="absolute inset-0 border-2 border-white pointer-events-none rounded" />}
                        </div>
                      );
                    } else if (clip.trackId.startsWith('overlay') || track.type === 'overlay') {
                      // Overlay segments: Beautiful customized watermark or lens flare badges
                      const isWatermark = clip.name.toLowerCase().includes('watermark');
                      
                      if (isWatermark) {
                        customClipStyle = isSelected
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-500/30'
                          : 'border-amber-600/35 bg-[#201b15] hover:bg-[#28221a]';
                          
                        renderContent = (
                          <div className="relative z-10 flex items-center gap-1.5 px-1 font-bold text-amber-500 text-[10px]">
                            <span>👑</span>
                            <span>Watermark</span>
                          </div>
                        );
                      } else {
                        customClipStyle = isSelected
                          ? 'border-teal-400 bg-teal-500/25 ring-2 ring-teal-500/30'
                          : 'border-teal-700/35 bg-[#0c1c18] hover:bg-[#0f2420]';
                          
                        renderContent = (
                          <div className="relative z-10 flex items-center gap-1.5 px-1 font-bold text-teal-400 text-[10px]">
                            <span className="w-2.5 h-2.5 rounded-full border border-teal-400 flex items-center justify-center bg-teal-950">
                              <span className="w-1 h-1 rounded-full bg-teal-300" />
                            </span>
                            <span>Lens Flare</span>
                          </div>
                        );
                      }
                    } else if (clip.trackId.startsWith('audio') || clip.trackId.startsWith('music') || track.type === 'audio' || track.type === 'music') {
                      const isAudio = clip.trackId.startsWith('audio') || track.type === 'audio';
                      const colorTheme = isAudio ? 'emerald' : 'blue';
                      
                      customClipStyle = isAudio
                        ? (isSelected 
                          ? 'border-emerald-400 bg-[#064e3b] shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                          : 'border-emerald-600/20 bg-[#022c22]/85 hover:bg-[#022c22]/95')
                        : (isSelected 
                          ? 'border-blue-400 bg-[#1e3a8a] shadow-[0_0_12px_rgba(59,130,246,0.2)]'
                          : 'border-blue-600/20 bg-[#172554]/85 hover:bg-[#172554]/95');
                          
                      const waveColor = isAudio ? '#10b981' : '#3b82f6';
                      
                      // Generate deterministic high-fidelity waveform points
                      const waveCount = Math.floor(clip.duration * 5.2);
                      const waveHeights = generateWaveformPoints(clip, Math.min(120, waveCount));
                      
                      renderContent = (
                        <div className="relative z-10 w-full h-full flex flex-col justify-between py-1 select-none pointer-events-none">
                          {/* Label context info with dynamic speed/volume indicators */}
                          <div className={`px-2 font-bold truncate text-[10.5px] flex items-center justify-between relative z-10 ${isAudio ? 'text-emerald-300' : 'text-blue-300'}`}>
                            <span className="truncate">{clip.name}</span>
                            <div className="flex items-center gap-1 shrink-0 font-mono text-[8px] bg-black/60 px-1 py-0.5 rounded border border-white/5 text-slate-300">
                              {clip.speed !== 1.0 && <span>{clip.speed.toFixed(2)}x</span>}
                              {clip.volume !== 100 && <span>{clip.volume}% vol</span>}
                            </div>
                          </div>
                          
                          {/* Real-time symmetrical waveform visualizer that reacts to speed, volume, and playback heads */}
                          <div className="absolute inset-0 pt-4.5 pb-1 flex items-center justify-around gap-[1.5px] pointer-events-none px-2.5 z-0">
                            {waveHeights.map((h, index) => {
                              // Identify sample timing to reflect active played status vs unplayed ambient timeline look
                              const fraction = index / Math.max(1, waveHeights.length - 1);
                              const sampleTime = clip.start + fraction * clip.duration;
                              const isPlayed = playheadPosition >= sampleTime;
                              
                              let barColor;
                              if (isAudio) {
                                barColor = isPlayed 
                                  ? 'rgba(52, 211, 153, 0.9)'  // Gorgeous vivid green highlighting finished progress
                                  : 'rgba(16, 185, 129, 0.25)'; // Softer backdrop
                              } else {
                                barColor = isPlayed 
                                  ? 'rgba(96, 165, 250, 0.9)'  // Rich electric blue matching music track highlight
                                  : 'rgba(59, 130, 246, 0.25)'; // Softer backdrop
                              }

                              return (
                                <div
                                  key={index}
                                  className="w-[1.5px] rounded-full"
                                  style={{ 
                                    height: `${Math.max(6, h * 100)}%`, 
                                    backgroundColor: barColor 
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={clip.id}
                        onMouseDown={(e) => handleDragStart(e, clip)}
                        className={`absolute h-[40px] rounded-md border flex items-center justify-between px-2 cursor-grab active:cursor-grabbing text-white transition overflow-hidden ${customClipStyle}`}
                        style={{
                          left: `${clip.start * secPixelWidth}px`,
                          width: `${clip.duration * secPixelWidth}px`,
                          opacity: isSelected ? 1 : 0.85
                        }}
                      >
                        {renderContent}

                        {/* Draggable stretch edges on selected node */}
                        {isSelected && !isLocked && (
                          <>
                            {/* Left Resize/Stretch */}
                            <div
                              onMouseDown={(e) => handleResizeStart(e, clip, 'left')}
                              className="absolute left-0 top-0 bottom-0 w-2.5 bg-white/40 hover:bg-white active:bg-purple-400 cursor-ew-resize flex items-center justify-center z-20 transition"
                              title="Drag to stretch/shink start"
                            >
                              <div className="w-[1.5px] h-3 bg-slate-950 rounded-full" />
                            </div>

                            {/* Right Resize/Stretch */}
                            <div
                              onMouseDown={(e) => handleResizeStart(e, clip, 'right')}
                              className="absolute right-0 top-0 bottom-0 w-2.5 bg-white/40 hover:bg-white active:bg-purple-400 cursor-ew-resize flex items-center justify-center z-20 transition"
                              title="Drag to stretch/shrink duration"
                            >
                              <div className="w-[1.5px] h-3 bg-slate-955 rounded-full" />
                            </div>
                          </>
                        )}

                        {/* Lock overlay banner */}
                        {isLocked && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
                            <Lock className="h-3 w-3 text-purple-400" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

          </div>

        </div>

        {/* RIGHT SIDEBAR COMPARTMENT: Beautiful real-time decibel (DB) Audio VU Meter */}
        <div className="w-[56px] bg-[#06070a]/95 border-l border-purple-500/10 flex flex-col shrink-0">
          {/* Spacer aligned with ruler top */}
          <div className="h-[24px] bg-[#07080d] border-b border-purple-500/15 shrink-0" />
          
          <div className="flex-1 flex items-center justify-between px-1.5 py-4 text-slate-500 font-mono">
            {/* Decibel tick values */}
            <div className="flex flex-col justify-between h-full text-[7.5px] text-slate-400 font-semibold pr-1 border-r border-slate-900 leading-none">
              <span>0</span>
              <span>-6</span>
              <span>-12</span>
              <span>-18</span>
              <span>-24</span>
              <span>-30</span>
              <span>-36</span>
              <span>-42</span>
              <span>-48</span>
              <span>-54</span>
            </div>
            
            {/* Lanes for L and R channels */}
            <div className="flex-1 h-full flex justify-around items-end bg-slate-950/65 rounded-sm p-0.5 gap-[3px] border border-slate-900/40 relative">
              <AudioLevelLane isActive={isPlayingMediaActive} channel="L" />
              <AudioLevelLane isActive={isPlayingMediaActive} channel="R" />
              
              {/* L R labels under VU bars */}
              <div className="absolute -bottom-3.5 inset-x-0 flex justify-around text-[7.5px] font-bold text-slate-400 select-none">
                <span>L</span>
                <span>R</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
