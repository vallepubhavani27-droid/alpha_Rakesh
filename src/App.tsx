import React, { useState, useEffect } from 'react';
import { 
  Video, Play, Sparkles, Sidebar as SidebarIcon, Undo2, Redo2, Settings as SettingsIcon,
  Download, ArrowUpRight, Film, HelpCircle, Layers, Sliders, Volume2, UploadCloud,
  FileText, Speech, Music, Scissors, LayoutTemplate, Heart, Palette, Type, Shield, RotateCcw
} from 'lucide-react';

import { TimelineClip, MediaItem, ProjectSettings, ScriptResponse } from './types';
import Timeline from './components/Timeline';
import PreviewArea from './components/PreviewArea';
import PropertiesPanel from './components/PropertiesPanel';
import MediaPanel from './components/MediaPanel';
import SettingsModal from './components/SettingsModal';
import ExportDrawer from './components/ExportDrawer';
import AITools from './components/AITools';
import NewProjectModal from './components/NewProjectModal';
import { Plus } from 'lucide-react';

const INITIAL_CLIPS: TimelineClip[] = [
  {
    id: 'clip-text-1',
    trackId: 'text',
    name: 'EXPLORE THE WORLD',
    captionText: 'EXPLORE THE WORLD',
    start: 0,
    duration: 13,
    sourceStart: 0,
    scale: 120, x: 0, y: -40, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'clip-text-2',
    trackId: 'text',
    name: 'ADVENTURE AWAITS',
    captionText: 'ADVENTURE AWAITS',
    start: 18,
    duration: 5,
    sourceStart: 0,
    scale: 130, x: 0, y: -40, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'clip-vid-1',
    trackId: 'video',
    name: 'Serene Mountain Reflection',
    mediaId: 'stock-vid-1',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    start: 0,
    duration: 10,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    waveformPoints: [0.8, 0.5, 0.9, 0.4, 0.2, 0.6, 0.8, 0.4]
  },
  {
    id: 'clip-vid-2',
    trackId: 'video',
    name: 'Golden Forest Corridor',
    mediaId: 'stock-vid-2',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    start: 10,
    duration: 8,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
    brightness: 105, contrast: 100, saturation: 102, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
    waveformPoints: [0.4, 0.3, 0.6, 0.8, 0.5, 0.2, 0.4, 0.3]
  },
  {
    id: 'clip-vid-3',
    trackId: 'video',
    name: 'Sunset Balloon Ascent',
    mediaId: 'stock-vid-3',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    start: 18,
    duration: 12,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
    brightness: 100, contrast: 105, saturation: 110, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'warm',
    waveformPoints: [0.3, 0.5, 0.8, 0.9, 0.4, 0.5, 0.6, 0.7]
  },
  {
    id: 'clip-overlay-1',
    trackId: 'overlay',
    name: 'Watermark Logo',
    mediaId: 'stock-img-1',
    url: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?w=800&auto=format&fit=crop&q=80',
    start: 1,
    duration: 3,
    sourceStart: 0,
    scale: 40, x: -140, y: -100, rotation: 0, flipH: false, flipV: false, opacity: 60, speed: 1.0, volume: 0, blendMode: 'screen',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'clip-overlay-2',
    trackId: 'overlay',
    name: 'Lens Flare overlay',
    mediaId: 'stock-img-2',
    url: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=800&auto=format&fit=crop&q=80',
    start: 19,
    duration: 3,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 15, flipH: false, flipV: false, opacity: 75, speed: 1.0, volume: 0, blendMode: 'screen',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'clip-aud-1',
    trackId: 'audio',
    name: 'Voice Over.mp3',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    start: 0,
    duration: 35,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  },
  {
    id: 'clip-music-1',
    trackId: 'music',
    name: 'Inspiring Background Music.mp3',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    start: 0,
    duration: 35,
    sourceStart: 0,
    scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 75, blendMode: 'normal',
    brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
  }
];

export default function App() {
  const [settings, setSettings] = useState<ProjectSettings>({
    aspectRatio: '16:9',
    defaultDuration: 5,
    defaultFrameRate: 30,
    backgroundColor: '#000000',
    previewAnimation: true,
    tooltips: true,
    rippleDelete: false,
    autoAdjustClips: true
  });

  const [clips, setClips] = useState<TimelineClip[]>(() => {
    const saved = localStorage.getItem('alpha_saved_clips');
    const loadedClips: TimelineClip[] = saved ? JSON.parse(saved) : INITIAL_CLIPS;
    return loadedClips.map(clip => {
      if (clip.id === 'clip-aud-1') {
        return { 
          ...clip, 
          trackId: 'audio',
          url: clip.url || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' 
        };
      }
      if (clip.id === 'clip-music-1') {
        return { 
          ...clip, 
          trackId: 'music',
          url: clip.url || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' 
        };
      }
      return clip;
    });
  });

  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [playheadPosition, setPlayheadPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLeftNav, setActiveLeftNav] = useState<'Media' | 'AI Tools' | 'Templates' | 'Text' | 'Elements' | 'Audio' | 'Transitions' | 'Filters' | 'Effects' | 'Brand Kit'>('Media');
  const [activeAIToolTab, setActiveAIToolTab] = useState<'auto-edit' | 'script' | 'captions' | 'voice' | 'music'>('auto-edit');
  const [uploadedMedia, setUploadedMedia] = useState<MediaItem[]>([]);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [autoEditToast, setAutoEditToast] = useState<string | null>(null);

  // Compute dynamic timeline duration based on maximum clip endings and saved settings
  const maxClipEnd = clips.reduce((max, clip) => Math.max(max, clip.start + clip.duration), 35);
  const timelineDuration = Math.max(35, Math.ceil(maxClipEnd + 5));

  // Panel Resizing States
  const [leftPanelWidth, setLeftPanelWidth] = useState(310);
  const [rightPanelWidth, setRightPanelWidth] = useState(300);
  const [timelineHeight, setTimelineHeight] = useState(320);

  // Panel resizing dragging handlers
  const handleLeftResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftPanelWidth;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      setLeftPanelWidth(Math.max(200, Math.min(500, startWidth + deltaX)));
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleRightResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = rightPanelWidth;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      setRightPanelWidth(Math.max(200, Math.min(500, startWidth - deltaX)));
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleTimelineResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = timelineHeight;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      setTimelineHeight(Math.max(180, Math.min(600, startHeight - deltaY)));
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Auto incrementing master playhead timer
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (isPlaying) {
      timer = setInterval(() => {
        setPlayheadPosition(prev => {
          if (prev >= timelineDuration) {
            setIsPlaying(false);
            return 0;
          }
          return parseFloat((prev + 0.1).toFixed(2));
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timelineDuration]);

  // Persists clips change
  const handleClipsChange = (newClips: TimelineClip[]) => {
    setClips(newClips);
    localStorage.setItem('alpha_saved_clips', JSON.stringify(newClips));
    setIsSaved(false);
    setTimeout(() => setIsSaved(true), 1200); // Trigger Autosaved visual cue
  };

  const handleUpdateClip = (updated: TimelineClip) => {
    handleClipsChange(clips.map(c => c.id === updated.id ? updated : c));
  };

  const handleDeleteClip = (clipId: string) => {
    handleClipsChange(clips.filter(c => c.id !== clipId));
    if (selectedClipId === clipId) {
      setSelectedClipId(null);
    }
  };

  const activeSelectedClip = clips.find(c => c.id === selectedClipId) || null;

  // Header quick AI commands activation
  const triggerAITool = (tool: typeof activeLeftNav) => {
    setActiveLeftNav(tool);
    setIsExportOpen(false);
  };

  // 1. Adding clips from Media Grid
  const handleAddMedia = (media: MediaItem) => {
    let trackId: TimelineClip['trackId'] = 'video';
    if (media.type === 'audio') trackId = 'audio';
    if (media.type === 'image') trackId = 'overlay';

    // compute placement
    const existClips = clips.filter(c => c.trackId === trackId);
    let start = 0;
    if (existClips.length > 0) {
      // place at end of last clip
      const last = [...existClips].sort((a,b) => (b.start + b.duration) - (a.start + a.duration))[0];
      start = parseFloat((last.start + last.duration).toFixed(2));
    }

    const newClip: TimelineClip = {
      id: `${media.id}_timeline_${Date.now().toString().slice(-4)}`,
      trackId,
      mediaId: media.id,
      name: media.name,
      url: media.url,
      start,
      duration: media.duration || settings.defaultDuration,
      sourceStart: 0,
      scale: trackId === 'overlay' ? 50 : 100,
      x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
      brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
    };

    handleClipsChange([...clips, newClip]);
    setSelectedClipId(newClip.id);
  };

  // Handle uploaded files emulation
  const handleUploadFiles = (files: FileList) => {
    const nextArr: MediaItem[] = [];
    let firstVideoOrImageItem: MediaItem | null = null;
    for (let i = 0; i < files.length; i++) {
      const fl = files[i];
      const flType = fl.type.split('/')[0];
      const isVideo = flType === 'video';
      const isAudio = flType === 'audio';
      const isImage = flType === 'image';

      if (!isVideo && !isAudio && !isImage) continue;

      const item: MediaItem = {
        id: `upload-${Date.now()}-${i}`,
        name: fl.name,
        type: isVideo ? 'video' : isAudio ? 'audio' : 'image',
        url: URL.createObjectURL(fl),
        duration: isVideo ? 12 : isAudio ? 24 : 5,
        size: `${(fl.size / (1024 * 1024)).toFixed(1)} MB`
      };
      nextArr.push(item);
      if (!firstVideoOrImageItem && (isVideo || isImage)) {
        firstVideoOrImageItem = item;
      }
    }
    if (nextArr.length > 0) {
      setUploadedMedia(prev => [...prev, ...nextArr]);
      if (firstVideoOrImageItem) {
        handleAddMedia(firstVideoOrImageItem);
      }
    }
  };

  // 1. AI SCRIPT TRANSLATION -> Subtitle clip generator
  const handleAddGeneratedScriptClips = (script: ScriptResponse) => {
    let startCoord = 0;
    const txtClips: TimelineClip[] = script.sections.map((sec, idx) => {
      const clp: TimelineClip = {
        id: `ai-script-sub-${idx}-${Date.now().toString().slice(-3)}`,
        trackId: 'text',
        name: sec.caption,
        captionText: sec.caption,
        start: startCoord,
        duration: sec.duration,
        sourceStart: 0,
        scale: 110, x: 0, y: -40, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
        brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
      };
      startCoord += sec.duration + 1; // 1 second gap spacing
      return clp;
    });

    // Remove legacy text clips, overwrite with smart AI generations
    handleClipsChange(clips.filter(c => c.trackId !== 'text').concat(txtClips));
  };

  // 2. AI VOICE EXPORTS SYNTHESIS -> Adds voice over wave to audio track
  const handleAddGeneratedVoiceClip = (voiceText: string, voiceName: string, durationEstimate: number, audioBase64?: string, targetTrackId: 'audio' | 'music' = 'audio') => {
    // Determine suffix and MIME-type dynamically based on header byte bytes
    const isWav = audioBase64 ? audioBase64.startsWith('UklGR') : false;
    const simulatedUrl = audioBase64 
      ? (audioBase64.startsWith('data:') 
          ? audioBase64 
          : `data:audio/${isWav ? 'wav' : 'mp3'};base64,${audioBase64}`) 
      : 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3';

    // Find end coordinates to place seamlessly
    const audioClips = clips.filter(c => c.trackId === targetTrackId);
    let start = 0;
    if (audioClips.length > 0) {
      const last = [...audioClips].sort((a,b) => (b.start+b.duration) - (a.start+a.duration))[0];
      start = last.start + last.duration + 1;
    }

    const voiceClip: TimelineClip = {
      id: `ai-voice-tts-${Date.now().toString().slice(-4)}`,
      trackId: targetTrackId,
      name: targetTrackId === 'music' ? `AI Music (${voiceName}).wav` : `AI Voice (${voiceName}).${isWav ? 'wav' : 'mp3'}`,
      captionText: voiceText,
      url: simulatedUrl,
      start,
      duration: durationEstimate,
      sourceStart: 0,
      scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
      brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
    };

    handleClipsChange([...clips, voiceClip]);
    setSelectedClipId(voiceClip.id);
  };

  // 3. AI AUTO-EDIT SILENCE CUTS API
  const handleApplyAutoEdit = async (options?: any) => {
    let currentClips = [...clips];
    let targetClips = currentClips.filter(c => c.trackId === 'video' || c.trackId === 'overlay');

    // If a specific clip is selected and is a video/overlay clip, ONLY apply editing to that picked clip
    if (selectedClipId) {
      const selectedClip = currentClips.find(c => c.id === selectedClipId);
      if (selectedClip && (selectedClip.trackId === 'video' || selectedClip.trackId === 'overlay')) {
        targetClips = [selectedClip];
      }
    }
    
    // If no video/overlay clips on the timeline, check if we have any uploaded media or stock media
    if (targetClips.length === 0) {
      const videoOrImageMedia = uploadedMedia.filter(m => m.type === 'video' || m.type === 'image');
      if (videoOrImageMedia.length > 0) {
        // Automatically add the uploaded items to the timeline first
        const added: TimelineClip[] = videoOrImageMedia.map((media, idx) => ({
          id: `${media.id}_timeline_auto_${Date.now().toString().slice(-4)}_${idx}`,
          trackId: media.type === 'image' ? 'overlay' : 'video',
          mediaId: media.id,
          name: media.name,
          url: media.url,
          start: idx * 10,
          duration: media.duration || settings.defaultDuration,
          sourceStart: 0,
          scale: media.type === 'image' ? 50 : 100,
          x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 80, blendMode: 'normal',
          brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none'
        }));
        currentClips = [...currentClips, ...added];
        targetClips = added;
      } else {
        setAutoEditToast("No video uploaded yet! Drag a video from 'Media' library on the left or click upload field first.");
        setTimeout(() => {
          setAutoEditToast(null);
        }, 6000);
        return;
      }
    }

    try {
      const response = await fetch('/api/ai/auto-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          clips: targetClips,
          options 
        })
      });
      const data = await response.json();
      
      // Preserve all clips NOT being edited (this fixes the critical bug where unedited video clips were wiped out)
      const restClips = currentClips.filter(c => !targetClips.some(tc => tc.id === c.id));
      const updatedClips = [...restClips, ...data.editedClips];
      handleClipsChange(updatedClips);

      // Seek playhead to the beginning of the edited video clip so they can immediately preview it!
      if (data.editedClips && data.editedClips.length > 0) {
        const firstEdited = data.editedClips[0];
        setPlayheadPosition(firstEdited.start);
        setSelectedClipId(firstEdited.id);
      }

      if (data.message) {
        setAutoEditToast(data.message);
        setTimeout(() => {
          setAutoEditToast(null);
        }, 6500);
      }
    } catch (e) {
      console.error(e);
      setAutoEditToast("AI Enhancer engine connection error. Please try again.");
    }
  };

  // 4. AI BEAT CUTS RECOMMENDING TIMELINES
  const handleApplyBeatSync = (bpm: number, cuts: Array<{ clipIndex: number, cutAtTime: number }>) => {
    // Shrinks or snaps existing video clip durations to music energy intervals
    let lastCut = 0;
    const reSyncVids = clips.filter(c => c.trackId === 'video').map((clip, index) => {
      const recommendation = cuts.find(c => c.clipIndex === index);
      const targetDuration = recommendation ? (recommendation.cutAtTime - lastCut) : clip.duration;
      const res = {
        ...clip,
        start: lastCut,
        duration: targetDuration
      };
      lastCut += targetDuration;
      return res;
    });

    handleClipsChange(clips.filter(c => c.trackId !== 'video').concat(reSyncVids));
  };

  // 4b. AI LIP-SYNC TALKING CHARACTER
  const handleAddTalkingCharacterClip = (newClip: TimelineClip) => {
    const restClips = clips.filter(c => c.trackId !== 'video');
    handleClipsChange([newClip, ...restClips]);
    setSelectedClipId(newClip.id);
    setPlayheadPosition(0);
  };

  // 5. AI SPEECH-TO-TEXT DIALOG CREATION
  const handleApplySpeechToTextCaptions = async (
    textContext: string,
    sendTimelineClips?: boolean,
    preparsedSubtitles?: Array<{ text: string; start: number; duration: number }>,
    stylePreset?: 'classic' | 'bold' | 'modern' | 'viral'
  ) => {
    try {
      let subtitles = preparsedSubtitles;
      if (!subtitles) {
        const bodyPayload = sendTimelineClips 
          ? { audioName: 'timeline_synthesis.wav', textContext, timelineClips: clips.filter(c => c.trackId === 'video' || c.trackId === 'audio') }
          : { audioName: 'narrations.wav', textContext };

        const response = await fetch('/api/ai/auto-captions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload)
        });
        const data = await response.json();
        subtitles = data.subtitles;
      }

      if (!subtitles || !Array.isArray(subtitles)) return;
      
      // Determine style presets values
      let textColor = '#ffffff';
      let textBgColor = 'rgba(0,0,0,0.85)';
      let textSize = 11;
      let textFont: 'sans' | 'mono' | 'serif' | 'display' = 'sans';
      let textWeight: 'normal' | 'semibold' | 'bold' | 'extrabold' = 'semibold';

      if (stylePreset === 'bold') {
        textColor = '#fbbf24'; // Amber yellow
        textBgColor = 'rgba(0,0,0,0.95)';
        textSize = 13;
        textFont = 'display';
        textWeight = 'extrabold';
      } else if (stylePreset === 'modern') {
        textColor = '#a78bfa'; // Purple
        textBgColor = 'rgba(8,13,30,0.9)';
        textSize = 12;
        textFont = 'display';
        textWeight = 'bold';
      } else if (stylePreset === 'viral') {
        textColor = '#22d3ee'; // Cyan
        textBgColor = 'transparent';
        textSize = 14;
        textFont = 'display';
        textWeight = 'extrabold';
      }

      // Map to styled text layers (preserving precise multi-layer coordinates and styling from character/narrator speech)
      const subClips: TimelineClip[] = subtitles.map((sub: any, idx: number) => ({
        id: `ai-aligned-sub-${idx}-${Date.now().toString().slice(-3)}`,
        trackId: 'text',
        name: sub.text,
        captionText: sub.text,
        start: sub.start,
        duration: sub.duration,
        sourceStart: 0,
        scale: 110,
        x: 0,
        y: sub.y !== undefined ? sub.y : -40,
        rotation: 0,
        flipH: false,
        flipV: false,
        opacity: 100,
        speed: 1.0,
        volume: 100,
        blendMode: 'normal',
        brightness: 100,
        contrast: 100,
        saturation: 100,
        blur: 0,
        stabilization: false,
        lensCorrection: false,
        colorFilter: 'none',
        textColor: sub.textColor || textColor,
        textBgColor: sub.textBgColor || textBgColor,
        textSize,
        textFont: sub.textFont || textFont,
        textWeight: sub.textWeight || textWeight
      }));

      handleClipsChange(clips.filter(c => c.trackId !== 'text').concat(subClips));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#030308] text-slate-100 antialiased font-sans relative">
      
      {/* Toast Notification for Auto Edit */}
      {autoEditToast && (
        <div className="absolute top-18 right-6 z-50 max-w-sm bg-[#090b14]/95 border border-indigo-500/45 text-slate-100 p-3.5 rounded-xl shadow-2xl shadow-indigo-500/15 flex items-start gap-3 backdrop-blur-md animate-in slide-in-from-top-4 duration-300">
          <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/25 shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-slate-100 flex items-center gap-1.5">
              AI Video Enhancer Active
            </h4>
            <p className="text-[9.5px] text-indigo-200/90 mt-1 leading-relaxed font-sans">{autoEditToast}</p>
          </div>
          <button 
            onClick={() => setAutoEditToast(null)}
            className="text-slate-400 hover:text-slate-200 transition text-sm font-bold font-mono self-start cursor-pointer px-1 -mt-0.5"
          >
            ×
          </button>
        </div>
      )}
      
      {/* TOP HEADER MENU */}
      <header className="h-[64px] border-b border-purple-500/15 bg-slate-950/95 flex items-center justify-between px-6 shrink-0 relative z-10 glass-panel">
        
        {/* Left branding */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 shadow shadow-purple-900/45 border border-purple-500/35">
            <Film className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="font-extrabold text-xl font-mono text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-purple-400 tracking-wider">
              Alpha
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-slate-400 font-medium">New Project</span>
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${isSaved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
              <span className="text-[9px] text-slate-500 font-mono italic">
                {isSaved ? 'Autosaved' : 'Saving...'}
              </span>
            </div>
          </div>
        </div>

        {/* Center: TOP BAR AI TRIGGERS */}
        <div className="flex items-center gap-1 bg-[#06070a] p-1 rounded-xl border border-purple-500/10">
          {[
            { id: 'auto-editing', label: 'Auto Editing', tool: 'AI Tools', tab: 'auto-edit' },
            { id: 'script-gen', label: 'Script Generation', tool: 'AI Tools', tab: 'script' },
            { id: 'captions', label: 'Captions/subtitles', tool: 'AI Tools', tab: 'captions' },
            { id: 'voice-over', label: 'Voice-over', tool: 'AI Tools', tab: 'voice' },
            { id: 'music-sync', label: 'Music sync', tool: 'AI Tools', tab: 'music' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => {
                setActiveAIToolTab(btn.tab as any);
                triggerAITool(btn.tool as any);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeLeftNav === 'AI Tools' && activeAIToolTab === btn.tab
                  ? 'bg-purple-600/15 text-purple-300 shadow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-purple-500" />
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Right Header Navigation controls */}
        <div className="flex items-center gap-3">
          
          <button
            onClick={() => setIsNewProjectOpen(true)}
            className="py-2 px-3 bg-purple-600/10 hover:bg-purple-600/30 text-purple-300 hover:text-white rounded-lg text-xs font-bold font-mono tracking-wider transition border border-purple-500/25 flex items-center gap-1.5 cursor-pointer"
            title="Create a New Video Project"
          >
            <Plus className="h-4 w-4 text-purple-400" /> 
            <span>New Project</span>
          </button>

          {/* Undo/Redo */}
          <div className="flex items-center gap-1 border-r border-purple-500/15 pr-3">
            <button className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition" title="Undo (Ctrl+Z)">
              <Undo2 className="h-4 w-4" />
            </button>
            <button className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-white transition" title="Redo (Ctrl+Y)">
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 bg-slate-900/40 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white border border-purple-500/10 transition cursor-pointer"
            title="Settings Preferences"
          >
            <SettingsIcon className="h-4 w-4" />
          </button>

          <button
            onClick={() => { setIsExportOpen(!isExportOpen); }}
            className={`py-2 px-4 rounded-lg text-xs font-bold font-mono tracking-wider transition uppercase flex items-center gap-1.5 cursor-pointer ${
              isExportOpen
                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow shadow-purple-900/45'
                : 'bg-[#18192a] hover:bg-[#20213d] text-purple-300 border border-purple-500/25'
            }`}
          >
            <Download className="h-4 w-4" /> Export
          </button>
        </div>

      </header>

      {/* CORE FRAMEWORK WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* 1. Leftmost Rail Icon Navigation Bar */}
        <div className="w-[72px] border-r border-purple-500/15 bg-slate-950/95 flex flex-col py-4 items-center gap-4 shrink-0 glass-panel">
          {[
            { id: 'Media', label: 'Media', icon: Film },
            { id: 'AI Tools', label: 'AI Tools', icon: Sparkles },
            { id: 'Templates', label: 'Templates', icon: LayoutTemplate },
            { id: 'Text', label: 'Text', icon: Type },
            { id: 'Elements', label: 'Elements', icon: Layers },
            { id: 'Audio', label: 'Audio', icon: Volume2 },
            { id: 'Transitions', label: 'Transitions', icon: Scissors },
            { id: 'Filters', label: 'Filters', icon: Sliders },
            { id: 'Brand Kit', label: 'Brand Kit', icon: Shield },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeLeftNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveLeftNav(item.id as any); }}
                className={`w-[56px] h-[56px] rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-purple-600/15 text-purple-400 border border-purple-500/35 font-bold shadow'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-white'
                }`}
                title={item.label}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[8.5px] tracking-tight truncate w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Left side context panel */}
        <div className="flex shrink-0 relative group/left-panel" style={{ width: `${leftPanelWidth}px` }}>
          {/* Header width increase/decrease controls inside dynamic left panel wrapper */}
          <div className="absolute top-1.5 right-1.5 z-20 flex items-center gap-1 opacity-20 hover:opacity-100 transition-opacity">
            <button 
              onClick={() => setLeftPanelWidth(prev => Math.max(200, prev - 25))}
              className="p-1 rounded bg-[#0d0e15] hover:bg-purple-950 text-[9px] text-slate-400 hover:text-white border border-purple-500/20 font-bold font-mono cursor-pointer"
              title="Decrease sidebar width"
            >
              - w
            </button>
            <button 
              onClick={() => setLeftPanelWidth(prev => Math.min(500, prev + 25))}
              className="p-1 rounded bg-[#0d0e15] hover:bg-purple-950 text-[9px] text-slate-400 hover:text-white border border-purple-500/20 font-bold font-mono cursor-pointer"
              title="Increase sidebar width"
            >
              + w
            </button>
          </div>

          {activeLeftNav === 'Media' && (
            <MediaPanel
              onAddMediaToTimeline={handleAddMedia}
              uploadedMedia={uploadedMedia}
              onUploadMedia={handleUploadFiles}
            />
          )}

          {activeLeftNav === 'AI Tools' && (
            <AITools
              clips={clips}
              onAddGeneratedScriptClips={handleAddGeneratedScriptClips}
              onAddGeneratedVoiceClip={handleAddGeneratedVoiceClip}
              clipsCount={clips.length}
              onApplyAutoEdit={handleApplyAutoEdit}
              onApplyBeatSync={handleApplyBeatSync}
              onApplySpeechToTextCaptions={handleApplySpeechToTextCaptions}
              onAddTalkingCharacterClip={handleAddTalkingCharacterClip}
              activeTab={activeAIToolTab}
              onActiveTabChange={setActiveAIToolTab}
            />
          )}

          {/* Fallback default panel for other tabs */}
          {activeLeftNav !== 'Media' && activeLeftNav !== 'AI Tools' && (
            <div className="w-full border-r border-purple-500/15 bg-slate-950/95 p-6 flex flex-col justify-center items-center text-center space-y-3.5 text-xs text-slate-400">
              <Sparkles className="h-8 w-8 text-purple-400 animate-pulse" />
              <div>
                <h4 className="font-bold text-slate-200 uppercase tracking-widest text-[11px]">{activeLeftNav} Library</h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  Alpha Template packs, graphic overrides, transition wipes or styled overlays.
                </p>
              </div>
              <button
                onClick={() => triggerAITool('AI Tools')}
                className="py-1.5 px-4 bg-purple-600/15 text-purple-300 font-bold border border-purple-500/25 rounded-md text-[10px] uppercase cursor-pointer"
              >
                Launch AI Optimizer
              </button>
            </div>
          )}
        </div>

        {/* Draggable Vertical Resize Divider Handler (Left sidebar to Viewport) */}
        <div
          onMouseDown={handleLeftResizeStart}
          className="w-1.5 hover:w-2 bg-purple-500/5 hover:bg-purple-500/55 cursor-col-resize transition-colors duration-150 h-full shrink-0 relative z-30 flex items-center justify-center group"
          title="Drag to resize sidebar width"
        >
          <div className="w-0.5 h-12 bg-purple-500/10 group-hover:bg-purple-500/40 rounded" />
        </div>

        {/* 3. Center viewport player area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          <PreviewArea
            timelineClips={clips}
            playheadPosition={playheadPosition}
            onPlayheadChange={setPlayheadPosition}
            isPlaying={isPlaying}
            onPlayingChange={setIsPlaying}
            timelineDuration={timelineDuration}
            settings={settings}
          />

          {/* Draggable Horizontal Resize Divider Handler (Viewport to Timeline layers) */}
          <div
            onMouseDown={handleTimelineResizeStart}
            className="h-1.5 hover:h-2 bg-purple-500/5 hover:bg-purple-500/55 cursor-row-resize transition-colors duration-150 w-full shrink-0 relative z-30 flex items-center justify-center group"
            title="Drag to resize timeline layers panel height"
          >
            <div className="h-0.5 w-16 bg-purple-500/10 group-hover:bg-purple-500/40 rounded" />
          </div>

          {/* 4. Bottom timeline controls wrapped in height container with resizing overrides */}
          <div className="relative shrink-0 overflow-hidden shadow-inner" style={{ height: `${timelineHeight}px` }}>
            <div className="absolute top-2.5 right-6 z-20 flex items-center gap-1.5 opacity-30 hover:opacity-100 transition-opacity">
              <span className="text-[9px] text-slate-500 font-mono">Layers:</span>
              <button 
                onClick={() => setTimelineHeight(prev => Math.max(185, prev - 25))}
                className="px-1.5 py-0.5 rounded bg-[#10111a] hover:bg-purple-950 text-slate-400 hover:text-white border border-purple-500/20 text-[9px] font-bold cursor-pointer"
                title="Decrease layers panel height"
              >
                - h
              </button>
              <button 
                onClick={() => setTimelineHeight(prev => Math.min(600, prev + 25))}
                className="px-1.5 py-0.5 rounded bg-[#10111a] hover:bg-purple-950 text-slate-400 hover:text-white border border-purple-500/20 text-[9px] font-bold cursor-pointer"
                title="Increase layers panel height"
              >
                + h
              </button>
            </div>
            
            <Timeline
              clips={clips}
              selectedClipId={selectedClipId}
              onSelectClip={setSelectedClipId}
              playheadPosition={playheadPosition}
              onPlayheadChange={setPlayheadPosition}
              onClipsChange={handleClipsChange}
              timelineDuration={timelineDuration}
              height={timelineHeight}
            />
          </div>

        </div>

        {/* Draggable Vertical Resize Divider Handler (Viewport to Properties panel) */}
        <div
          onMouseDown={handleRightResizeStart}
          className="w-1.5 hover:w-2 bg-purple-500/5 hover:bg-purple-500/55 cursor-col-resize transition-colors duration-150 h-full shrink-0 relative z-30 flex items-center justify-center group"
          title="Drag to resize properties width"
        >
          <div className="w-0.5 h-12 bg-purple-500/10 group-hover:bg-purple-500/40 rounded" />
        </div>

        {/* 5. Right Properties control panel */}
        <div className="flex shrink-0 relative group/properties-panel" style={{ width: `${rightPanelWidth}px` }}>
          <div className="absolute top-1.5 left-1.5 z-20 flex items-center gap-1 opacity-20 hover:opacity-100 transition-opacity">
            <button 
              onClick={() => setRightPanelWidth(prev => Math.max(200, prev - 25))}
              className="p-1 rounded bg-[#0d0e15] hover:bg-[#15122e] text-[9px] text-slate-400 hover:text-white border border-purple-500/20 font-bold font-mono cursor-pointer"
              title="Decrease panel width"
            >
              - w
            </button>
            <button 
              onClick={() => setRightPanelWidth(prev => Math.min(500, prev + 25))}
              className="p-1 rounded bg-[#0d0e15] hover:bg-[#15122e] text-[9px] text-slate-400 hover:text-white border border-purple-500/20 font-bold font-mono cursor-pointer"
              title="Increase panel width"
            >
              + w
            </button>
          </div>
          <PropertiesPanel
            selectedClip={activeSelectedClip}
            onUpdateClip={handleUpdateClip}
            onDeleteClip={handleDeleteClip}
            onApplySpeechToTextCaptions={handleApplySpeechToTextCaptions}
            onAddGeneratedVoiceClip={handleAddGeneratedVoiceClip}
            onApplyBeatSync={handleApplyBeatSync}
            clipsCount={clips.length}
          />
        </div>

        {/* 6. Collapse/expand export panel */}
        <ExportDrawer
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          timelineDuration={timelineDuration}
        />

      </div>

      {/* 7. Settings dialog Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
      />

      {/* 8. Create New Project Selection & Presets Modal */}
      <NewProjectModal
        isOpen={isNewProjectOpen}
        onClose={() => setIsNewProjectOpen(false)}
        onCreateProject={(presetClips, overrides) => {
          setClips(presetClips);
          setSettings(prev => ({ 
            ...prev, 
            aspectRatio: overrides.aspectRatio || prev.aspectRatio,
            backgroundColor: overrides.backgroundColor || prev.backgroundColor
          }));
          setSelectedClipId(null);
          setPlayheadPosition(0);
          setIsSaved(false);
          localStorage.setItem('alpha_saved_clips', JSON.stringify(presetClips));
          setTimeout(() => setIsSaved(true), 1200);
        }}
      />

    </div>
  );
}
