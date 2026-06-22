import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Maximize, Volume2, Move, Type, HelpCircle, Sparkles } from 'lucide-react';
import { TimelineClip, ProjectSettings } from '../types';

interface PreviewAreaProps {
  timelineClips: TimelineClip[];
  playheadPosition: number; // in seconds
  onPlayheadChange: (pos: number) => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  timelineDuration: number;
  settings?: ProjectSettings;
}

interface AudioPlayerItemProps {
  clip: TimelineClip;
  playheadPosition: number;
  isPlaying: boolean;
  globalVolume: number;
  key?: string;
}

function AudioPlayerItem({ clip, playheadPosition, isPlaying, globalVolume }: AudioPlayerItemProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const isFirstLoadRef = useRef(true);

  // Sync volume of the audio element securely and clamp to standard boundaries [0, 1]
  useEffect(() => {
    if (audioRef.current) {
      const clipVolume = clip.volume !== undefined ? clip.volume : 100;
      const calcVol = (clipVolume / 100) * (globalVolume / 100);
      try {
        audioRef.current.volume = Math.max(0, Math.min(1, Number.isFinite(calcVol) ? calcVol : 1));
      } catch (err) {
        console.warn("Error setting audio volume:", err);
      }
    }
  }, [clip.volume, globalVolume]);

  // Sync play/pause state safely catching any autoplay aborts
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.play().catch((err) => {
          console.warn("Audio autoplay blocked or failed:", err.message);
        });
      } else {
        try {
          audio.pause();
        } catch (err) {
          console.warn("Audio pause error:", err);
        }
      }
    }
  }, [isPlaying]);

  // Sync playhead seek position securely
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const clipOffset = playheadPosition - clip.start;
      const targetTime = clip.sourceStart + clipOffset;
      if (Number.isFinite(targetTime) && targetTime >= 0) {
        try {
          // Prevent constant stutter during real-time updates by widening drift threshold when playing
          const maxAllowedDrift = isFirstLoadRef.current ? 0 : (isPlaying ? 1.5 : 0.2);
          if (Math.abs(audio.currentTime - targetTime) > maxAllowedDrift) {
            audio.currentTime = targetTime;
            isFirstLoadRef.current = false;
          }
        } catch (err) {
          console.warn("Audio currentTime seeking interrupted or failed:", err);
        }
      }
    }
  }, [playheadPosition, clip.start, clip.sourceStart, isPlaying]);

  return (
    <audio
      ref={audioRef}
      src={clip.url}
      className="hidden"
      preload="auto"
    />
  );
}

export default function PreviewArea({
  timelineClips,
  playheadPosition,
  onPlayheadChange,
  isPlaying,
  onPlayingChange,
  timelineDuration,
  settings
}: PreviewAreaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const talkingAudioRef = useRef<HTMLAudioElement>(null);
  const lastSyncedClipIdRef = useRef<string | null>(null);
  const [volume, setVolume] = useState(80);
  const [fitMode, setFitMode] = useState('Fit');
  const [previewZoom, setPreviewZoom] = useState(100);
  const [parentSize, setParentSize] = useState({ width: 640, height: 360 });

  // Find active video, overlay, or text under playhead
  const activeVideoClip = timelineClips.find(
    clip => clip.trackId === 'video' && playheadPosition >= clip.start && playheadPosition <= (clip.start + clip.duration)
  );

  // Sync play state of talking character audio
  useEffect(() => {
    const audio = talkingAudioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.play().catch((err) => {
          console.warn("Talking Avatar audio playback blocked or failed:", err);
        });
      } else {
        try {
          audio.pause();
        } catch (err) {}
      }
    }
  }, [isPlaying, activeVideoClip?.id]);

  // Sync seek of talking character audio
  useEffect(() => {
    const audio = talkingAudioRef.current;
    if (audio && activeVideoClip?.isTalkingCharacter) {
      const clipOffset = playheadPosition - activeVideoClip.start;
      const targetTime = activeVideoClip.sourceStart + clipOffset;
      if (Number.isFinite(targetTime) && targetTime >= 0) {
        try {
          const maxAllowedDrift = isPlaying ? 1.5 : 0.2;
          if (Math.abs(audio.currentTime - targetTime) > maxAllowedDrift) {
            audio.currentTime = targetTime;
          }
        } catch (err) {}
      }
    }
  }, [playheadPosition, activeVideoClip?.id, isPlaying]);

  // Sync volume of talking character audio
  useEffect(() => {
    const audio = talkingAudioRef.current;
    if (audio) {
      const clipVolume = activeVideoClip?.volume !== undefined ? activeVideoClip.volume : 100;
      const calcVol = (clipVolume / 100) * (volume / 100);
      try {
        audio.volume = Math.max(0, Math.min(1, Number.isFinite(calcVol) ? calcVol : 1));
      } catch (err) {}
    }
  }, [activeVideoClip?.volume, volume, activeVideoClip?.id]);

  // Monitor the actual dimensions of the preview container to resize fluidly and fit aspects perfectly
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setParentSize({ width, height });
        }
      }
    });
    observer.observe(containerRef.current);
    
    const initialRect = containerRef.current.getBoundingClientRect();
    if (initialRect.width > 0 && initialRect.height > 0) {
      setParentSize({ width: initialRect.width, height: initialRect.height });
    }
    
    return () => observer.disconnect();
  }, []);

  const activeOverlayClip = timelineClips.find(
    clip => clip.trackId === 'overlay' && playheadPosition >= clip.start && playheadPosition <= (clip.start + clip.duration)
  );

  const activeTextClips = timelineClips.filter(
    clip => clip.trackId === 'text' && playheadPosition >= clip.start && playheadPosition <= (clip.start + clip.duration)
  );

  // Find all active audio clips under playhead
  const activeAudioClips = timelineClips.filter(
    clip => (clip.trackId === 'audio' || clip.trackId === 'music') && playheadPosition >= clip.start && playheadPosition <= (clip.start + clip.duration)
  );

  // Sync volume of the video element safely
  useEffect(() => {
    if (videoRef.current) {
      const clipVolume = activeVideoClip?.volume !== undefined ? activeVideoClip.volume : 80;
      const calcVol = (clipVolume / 100) * (volume / 100);
      try {
        videoRef.current.volume = Math.max(0, Math.min(1, Number.isFinite(calcVol) ? calcVol : 0.8));
      } catch (err) {
        console.warn("Error setting video volume:", err);
      }
    }
  }, [volume, activeVideoClip?.id, activeVideoClip?.volume]);

  // Synchronize playing state with actual video element
  useEffect(() => {
    if (videoRef.current && activeVideoClip) {
      if (isPlaying) {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn("Video playback blocked or interrupted:", err.message);
            if (videoRef.current && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
              videoRef.current.muted = true;
              videoRef.current.play().catch(e => console.error("Muted playback fallback failed:", e));
            }
          });
        }
      } else {
        try {
          videoRef.current.pause();
        } catch (err) {
          console.warn("Video pausing error:", err);
        }
      }
    }
  }, [isPlaying, activeVideoClip?.id]);

  // Sync video element seek position during playhead scrubbing safely
  useEffect(() => {
    if (videoRef.current && activeVideoClip) {
      const clipOffset = playheadPosition - activeVideoClip.start;
      // Seek video to source offset
      const targetTime = activeVideoClip.sourceStart + clipOffset;
      if (Number.isFinite(targetTime) && targetTime >= 0) {
        try {
          const isClipChanged = lastSyncedClipIdRef.current !== activeVideoClip.id;
          // When playhead moves across clips or has high drift, seek precisely. When normal playing, allow drift up to 1.5s to prevent stuttering.
          const maxAllowedDrift = isClipChanged ? 0 : (isPlaying ? 1.5 : 0.2);
          
          if (Math.abs(videoRef.current.currentTime - targetTime) > maxAllowedDrift) {
            videoRef.current.currentTime = targetTime;
            lastSyncedClipIdRef.current = activeVideoClip.id;
          }
        } catch (err) {
          console.warn("Video timeline searching interrupted or failed:", err);
        }
      }
    } else if (!activeVideoClip) {
      lastSyncedClipIdRef.current = null;
    }
  }, [playheadPosition, activeVideoClip?.id, isPlaying]);

  // Video element updates playhead in real time when playing
  const handleTimeUpdate = () => {
    if (isPlaying && videoRef.current && activeVideoClip) {
      const clipOffset = videoRef.current.currentTime - activeVideoClip.sourceStart;
      const targetTimelinePos = activeVideoClip.start + clipOffset;
      if (targetTimelinePos <= timelineDuration) {
        onPlayheadChange(parseFloat(targetTimelinePos.toFixed(2)));
      } else {
        onPlayingChange(false);
      }
    }
  };

  // Keyboard shortcut listener for spacebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if inside text input
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        onPlayingChange(!isPlaying);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  const togglePlay = () => {
    onPlayingChange(!isPlaying);
  };

  const handleStepBack = () => {
    onPlayheadChange(Math.max(0, parseFloat((playheadPosition - 0.1).toFixed(2))));
  };

  const handleStepForward = () => {
    onPlayheadChange(Math.min(timelineDuration, parseFloat((playheadPosition + 0.1).toFixed(2))));
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  // Format helper
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
  };

  // Transform matrix based on selected clip properties
  const getTransformStyles = (clip: TimelineClip) => {
    let filterString = '';
    
    // Base preset filter
    if (clip.colorFilter === 'warm') {
      filterString += 'sepia(0.3) saturate(1.25) contrast(1.05) ';
    } else if (clip.colorFilter === 'cool') {
      filterString += 'hue-rotate(15deg) saturate(0.95) contrast(1.1) ';
    } else if (clip.colorFilter === 'cinematic') {
      filterString += 'contrast(1.22) saturate(1.1) brightness(0.98) ';
    } else if (clip.colorFilter === 'mono') {
      filterString += 'grayscale(1.0) contrast(1.15) ';
    }

    // Interactive adjustment variables
    const b = clip.brightness !== undefined ? clip.brightness : 100;
    const c = clip.contrast !== undefined ? clip.contrast : 100;
    const s = clip.saturation !== undefined ? clip.saturation : 100;
    const bl = clip.blur !== undefined ? clip.blur : 0;

    filterString += `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
    if (bl > 0) {
      filterString += ` blur(${bl}px)`;
    }

    return {
      transform: `translate(${clip.x}px, ${clip.y}px) rotate(${clip.rotation}deg) scale(${clip.scale / 100} ${clip.flipH ? '-1' : '1'}, ${clip.flipV ? '-1' : '1'})`,
      opacity: clip.opacity / 100,
      filter: filterString.trim() || 'none',
    };
  };

  // Determine current active aspect ratio matching clip specific context first, fallback to save settings
  let finalRatio = settings?.aspectRatio || '16:9';
  if (activeVideoClip) {
    if (activeVideoClip.aspectRatio) {
      finalRatio = activeVideoClip.aspectRatio;
    } else {
      const name = activeVideoClip.name.toLowerCase();
      const url = (activeVideoClip.url || '').toLowerCase();
      if (
        name.includes('vertical') || name.includes('9:16') || name.includes('portrait') || name.includes('tiktok') || name.includes('shorts') ||
        url.includes('vertical') || url.includes('916') || url.includes('portrait') || url.includes('tiktok') || url.includes('shorts')
      ) {
        finalRatio = '9:16';
      }
    }
  }

  // Translate to CSS aspect ratio property
  let aspectStyle = '16 / 9';
  let ratioValue = 16 / 9;
  if (finalRatio === '9:16') {
    aspectStyle = '9 / 16';
    ratioValue = 9 / 16;
  } else if (finalRatio === '1:1') {
    aspectStyle = '1 / 1';
    ratioValue = 1 / 1;
  } else if (finalRatio === '4:5') {
    aspectStyle = '4 / 5';
    ratioValue = 4 / 5;
  } else if (finalRatio === '21:9') {
    aspectStyle = '21 / 9';
    ratioValue = 21 / 9;
  }

  // Calculate the optimal fitted size for the canvas based on parent container bounds
  const getFittedDimensions = () => {
    const parentW = Math.max(100, parentSize.width - 32); // subtract some margins for safety
    const parentH = Math.max(100, parentSize.height - 32);

    let computedH = parentW / ratioValue;
    let computedW = parentW;

    if (computedH > parentH) {
      computedH = parentH;
      computedW = parentH * ratioValue;
    }

    return {
      width: Math.floor(computedW),
      height: Math.floor(computedH)
    };
  };

  const fittedDims = getFittedDimensions();

  // Separate graphic titles vs. auto captions/subtitles based on IDs
  const graphicTitles = activeTextClips.filter(c => !c.id.includes('sub') && !c.id.includes('caption'));
  const activeSubClips = activeTextClips.filter(c => c.id.includes('sub') || c.id.includes('caption'));

  // Collect spoken content from both subtitle tracks AND active audio talking narration/voices
  const spokenCaptions: Array<{ text: string; clip?: TimelineClip }> = [];

  // Add the subtitles from auto-captions track
  activeSubClips.forEach(c => {
    let text = c.captionText || c.name;
    if (text) {
      // Clean up metadata
      if (text.startsWith('Speech: "') && text.endsWith('"')) {
        text = text.slice(9, -1);
      } else if (text.startsWith('Speech:')) {
        text = text.slice(7);
      }
      text = text.replace(/^"|"$/g, '').trim(); // strip outer quotes
      if (text) spokenCaptions.push({ text, clip: c });
    }
  });

  // Add transcription subtitles from active talking voice/audio clips
  activeAudioClips.forEach(c => {
    let text = c.captionText;
    if (text) {
      if (text.startsWith('Speech: "') && text.endsWith('"')) {
        text = text.slice(9, -1);
      } else if (text.startsWith('Speech:')) {
        text = text.slice(7);
      }
      text = text.replace(/^"|"$/g, '').trim(); // strip outer quotes
      if (text) {
        spokenCaptions.push({ text, clip: c });
      }
    }
  });

  return (
    <div className="flex-1 bg-[#030308] flex flex-col min-w-[340px] text-xs">
      
      {/* 1. Main Viewport Stage / Screen Canvas */}
      <div 
        ref={containerRef}
        className="flex-1 relative flex items-center justify-center p-6 bg-slate-950/20 overflow-hidden"
      >
        <div 
          className="rounded-lg overflow-hidden border border-purple-500/10 shadow-2xl relative flex items-center justify-center transition-colors duration-150 bg-[#0a0b11]"
          style={{ 
            aspectRatio: aspectStyle,
            width: `${fittedDims.width}px`,
            height: `${fittedDims.height}px`,
            backgroundColor: settings?.backgroundColor || '#000000',
            transform: `scale(${previewZoom / 100})`
          }}
        >
          {/* Active Video Player */}
          {activeVideoClip ? (
            <div className="relative w-full h-full">
              {activeVideoClip.isTalkingCharacter ? (
                (() => {
                  let mouthFactor = 0;
                  const text = activeVideoClip.talkingText || "hello inside standard ai music synchronization lip sync tracker";
                  const words = text.split(/\s+/);
                  const wordIndex = Math.floor(playheadPosition * 1.6) % Math.max(1, words.length);
                  const currentWord = words[wordIndex] || "";
                  const letterIndex = Math.floor(playheadPosition * 14) % Math.max(1, currentWord.length);
                  const currentChar = currentWord[letterIndex]?.toLowerCase() || "";

                  if (isPlaying) {
                    if (["a", "o", "u", "w"].includes(currentChar)) {
                      mouthFactor = 0.95;
                    } else if (["e", "i", "y"].includes(currentChar)) {
                      mouthFactor = 0.65;
                    } else if (["m", "p", "b"].includes(currentChar)) {
                      mouthFactor = 0.05;
                    } else if (["l", "t", "d", "s"].includes(currentChar)) {
                      mouthFactor = 0.45;
                    } else if (currentChar === "" || currentChar === " ") {
                      mouthFactor = 0.0;
                    } else {
                      mouthFactor = 0.5 + Math.sin(playheadPosition * 24) * 0.45;
                    }
                  }

                  const topLipY = 15 - mouthFactor * 6;
                  const bottomLipY = 15 + mouthFactor * 10;
                  const leftLipX = 10;
                  const rightLipX = 30;

                  const mouthPath = `M ${leftLipX} 15 Q 20 ${topLipY}, ${rightLipX} 15 Q 20 ${bottomLipY}, ${leftLipX} 15 Z`;
                  const throatPath = `M ${leftLipX + 2.5} 15 Q 20 ${topLipY + 2.5}, ${rightLipX - 2.5} 15 Q 20 ${bottomLipY - 2.5}, ${leftLipX + 2.5} 15 Z`;

                  return (
                    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#020205]">
                      <img
                        src={activeVideoClip.characterImageUrl || activeVideoClip.url}
                        alt="AI Character"
                        className="w-full h-full object-contain select-none pointer-events-none"
                        style={getTransformStyles(activeVideoClip)}
                      />

                      {/* Dynamic Lip Sync Puppet overlay! */}
                      <div 
                        className="absolute"
                        style={{
                          left: `${activeVideoClip.mouthX ?? 50}%`,
                          top: `${activeVideoClip.mouthY ?? 62}%`,
                          transform: `translate(-50%, -50%) scale(${(activeVideoClip.mouthScale ?? 1.0) * (0.3 + mouthFactor * 1.0)})`,
                          transition: 'transform 0.04s ease-out'
                        }}
                      >
                        {/* Vector Speaking Mouth Shapes */}
                        <svg width="45" height="35" viewBox="0 0 40 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-[0_2.5px_5px_rgba(0,0,0,0.65)]">
                          {/* Outer Red Lips */}
                          <path 
                            d={mouthPath} 
                            fill="#f43f5e" 
                            stroke="#be123c" 
                            strokeWidth="1.8"
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                          />
                          {/* Inner Throat and teeth */}
                          {mouthFactor > 0.35 && (
                            <>
                              <path d={throatPath} fill="#4c0519" />
                              <path d="M 12 13 Q 20 14, 28 13 Q 28 15, 12 15 Z" fill="#ffffff" />
                              <path d={`M 14 17 Q 20 ${17 + mouthFactor * 4}, 26 17 Q 20 21, 14 17 Z`} fill="#fda4af" />
                            </>
                          )}
                          {mouthFactor <= 0.35 && (
                            <path d="M 10 15 Q 20 16, 30 15" stroke="#1c1917" strokeWidth="1.5" />
                          )}
                        </svg>
                      </div>

                      {/* Custom Audio Element for this Talking Character narration */}
                      {activeVideoClip.talkingAudioUrl && (
                        <audio
                          ref={talkingAudioRef}
                          src={activeVideoClip.talkingAudioUrl}
                          className="hidden"
                          preload="auto"
                        />
                      )}

                      {/* Metadata telemetry HUD display overlay */}
                      <div className="absolute right-3 top-3 bg-black/80 border border-purple-500/40 rounded px-2.5 py-1.5 font-mono text-[8px] text-purple-300 pointer-events-auto flex flex-col gap-0.5 shadow-lg select-none">
                        <span className="font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-ping" />
                          <span>AI LIP SYNC ENGAGED</span>
                        </span>
                        <span>Viseme Open: {(mouthFactor * 100).toFixed(0)}%</span>
                        <span>Track Offset: {playheadPosition.toFixed(2)}s</span>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <video
                  key={activeVideoClip.id}
                  ref={videoRef}
                  src={activeVideoClip.url}
                  autoPlay={isPlaying}
                  onEnded={() => onPlayingChange(false)}
                  className="w-full h-full object-contain pointer-events-none"
                  style={getTransformStyles(activeVideoClip)}
                  muted={volume === 0}
                  playsInline
                />
              )}
            </div>
          ) : (
            <div className="text-slate-700/40 text-[10px] uppercase font-mono tracking-wider animate-pulse font-medium">
              Blank Preview
            </div>
          )}

          {/* Active Overlay Layer */}
          {activeOverlayClip && (
            <img
              src={activeOverlayClip.url}
              alt="Overlay effect"
              className="absolute inset-0 w-full h-full object-cover mix-blend-screen pointer-events-none"
              style={{
                opacity: activeOverlayClip.opacity / 100,
                transform: `rotate(${activeOverlayClip.rotation}deg) scale(${activeOverlayClip.scale / 100})`
              }}
            />
          )}

          {/* Dynamic Graphic Titles */}
          {graphicTitles.map((textClip) => {
            const size = textClip.textSize !== undefined ? textClip.textSize : 12;
            let fontWeight = '800';
            if (textClip.textWeight === 'normal') fontWeight = '400';
            else if (textClip.textWeight === 'semibold') fontWeight = '600';
            else if (textClip.textWeight === 'bold') fontWeight = '700';
            else if (textClip.textWeight === 'extrabold') fontWeight = '800';

            let fontFamily = 'var(--font-sans)';
            if (textClip.textFont === 'mono') fontFamily = 'var(--font-mono)';
            else if (textClip.textFont === 'serif') fontFamily = 'Georgia, serif';
            else if (textClip.textFont === 'display') fontFamily = '"Space Grotesk", sans-serif';

            const alignment = textClip.textAlign || 'center';
            const color = textClip.textColor || '#ffffff';
            const bg = textClip.textBgColor || 'rgba(0,0,0,0.6)';

            return (
              <div
                key={textClip.id}
                className="absolute bottom-12 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded border border-white/5 tracking-wider max-w-[85%] break-words whitespace-normal"
                style={{
                  fontSize: `${size}px`,
                  fontWeight,
                  fontFamily,
                  textAlign: alignment as any,
                  color,
                  backgroundColor: bg === 'transparent' ? 'transparent' : bg,
                  transform: `translate(${textClip.x}px, ${textClip.y}px) rotate(${textClip.rotation}deg) scale(${textClip.scale / 100})`,
                  opacity: textClip.opacity / 100,
                  zIndex: 10
                }}
              >
                {textClip.captionText || textClip.name}
              </div>
            );
          })}

          {/* Premium Movie-style Dialog Subtitles & Narrator Captions */}
          {spokenCaptions.length > 0 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 w-[85%] max-w-[420px] pointer-events-none z-20">
              {spokenCaptions.map((cap, idx) => {
                const clip = cap.clip;
                const size = clip?.textSize !== undefined ? clip.textSize : 11;
                let fontWeight = '600';
                if (clip?.textWeight === 'normal') fontWeight = '400';
                else if (clip?.textWeight === 'semibold') fontWeight = '600';
                else if (clip?.textWeight === 'bold') fontWeight = '700';
                else if (clip?.textWeight === 'extrabold') fontWeight = '800';

                let fontFamily = 'var(--font-sans)';
                if (clip?.textFont === 'mono') fontFamily = 'var(--font-mono)';
                else if (clip?.textFont === 'serif') fontFamily = 'Georgia, serif';
                else if (clip?.textFont === 'display') fontFamily = '"Space Grotesk", sans-serif';

                const alignment = clip?.textAlign || 'center';
                const color = clip?.textColor || '#ffffff';
                const bg = clip?.textBgColor || 'rgba(0,0,0,0.85)';

                return (
                  <div 
                    key={idx}
                    className="px-2.5 py-1 rounded border border-white/10 tracking-wide leading-normal shadow-lg shadow-black/40 break-words whitespace-normal pointer-events-auto transition-all duration-200"
                    style={{
                      fontSize: `${size}px`,
                      fontWeight,
                      fontFamily,
                      textAlign: alignment as any,
                      color,
                      backgroundColor: bg === 'transparent' ? 'transparent' : bg,
                      transform: `translate(${clip?.x !== undefined ? clip.x : 0}px, ${clip?.y !== undefined ? clip.y : 0}px)`,
                    }}
                  >
                    {cap.text}
                  </div>
                );
              })}
            </div>
          )}

          {/* Rendering corner indicator */}
          <div className="absolute top-2 left-2 bg-purple-600/20 text-purple-300 font-mono text-[9px] font-bold py-0.5 px-2 rounded-full border border-purple-500/30 uppercase tracking-widest animate-pulse">
            Realtime Previews
          </div>
        </div>
      </div>

      {/* 2. Audio playback elements (for timeline audio tracks) */}
      {activeAudioClips.map((clip) => (
        <AudioPlayerItem
          key={clip.id}
          clip={clip}
          playheadPosition={playheadPosition}
          isPlaying={isPlaying}
          globalVolume={volume}
        />
      ))}

      {/* 3. Player Toolbar Controllers */}
      <div className="p-3 border-t border-purple-500/10 bg-[#06070a] flex items-center justify-between px-6">
        
        {/* Left Side: Timestamps - e.g. 00:00:24 / 00:02:10 */}
        <div className="flex items-center gap-2 text-slate-300 font-mono">
          <span className="text-purple-400 font-bold">{formatTime(playheadPosition)}</span>
          <span className="text-slate-600">/</span>
          <span className="text-slate-500">{formatTime(timelineDuration)}</span>
        </div>

        {/* Center: Play controllers */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleStepBack}
            className="p-1 px-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition cursor-pointer"
            title="Step Back 1 frame (P)"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            onClick={togglePlay}
            className={`p-2.5 rounded-full flex items-center justify-center transition cursor-pointer ${
              isPlaying 
                ? 'bg-[#1a1c2e] text-purple-400 border border-purple-500/30' 
                : 'bg-purple-600 hover:bg-purple-500 text-white shadow shadow-purple-900/30'
            }`}
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-purple-400" /> : <Play className="h-4 w-4 fill-white ml-0.5" />}
          </button>
          <button
            onClick={handleStepForward}
            className="p-1 px-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition cursor-pointer"
            title="Step Forward 1 frame (N)"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* Right Side: Options Fit, Vol, Fullscreen */}
        <div className="flex items-center gap-4">
          
          {/* Zoom controls for preview stage resize */}
          <div className="flex items-center gap-1 bg-[#030307] border border-purple-500/15 rounded px-2 py-0.5 select-none">
            <span className="text-[9.5px] font-mono text-slate-500 uppercase tracking-tight mr-1">Zoom:</span>
            <button
              onClick={() => setPreviewZoom(prev => Math.max(50, prev - 10))}
              className="p-0.5 px-1.5 hover:bg-purple-950/40 border border-purple-500/10 hover:border-purple-500/30 text-purple-300 rounded text-[10px] font-bold"
              title="Decrease preview window scale"
            >
              -
            </button>
            <span className="text-[10px] font-bold font-mono text-slate-300 w-8 text-center">{previewZoom}%</span>
            <button
              onClick={() => setPreviewZoom(prev => Math.min(150, prev + 10))}
              className="p-0.5 px-1.5 hover:bg-purple-950/40 border border-purple-500/10 hover:border-purple-500/30 text-purple-300 rounded text-[10px] font-bold"
              title="Increase preview window scale"
            >
              +
            </button>
          </div>

          {/* Fit Dropdown */}
          <select
            value={fitMode}
            onChange={(e) => {
              const val = e.target.value;
              setFitMode(val);
              if (val === 'Fit') setPreviewZoom(100);
              else if (val === '50%') setPreviewZoom(50);
              else if (val === '100%') setPreviewZoom(100);
              else if (val === '200%') setPreviewZoom(200);
            }}
            className="bg-[#030307] border border-purple-500/10 text-slate-400 rounded py-1 px-2 font-mono text-[10px] outline-none cursor-pointer"
          >
            <option value="Fit">Fit (16:9)</option>
            <option value="50%">50%</option>
            <option value="100%">100%</option>
            <option value="200%">200%</option>
          </select>

          {/* Volume bars */}
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-slate-500" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-16 accent-purple-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white transition cursor-pointer"
            title="Fullscreen Frame View (F)"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
