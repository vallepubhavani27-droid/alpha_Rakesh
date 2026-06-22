import React, { useState } from 'react';
import { TimelineClip } from '../types';
import { 
  Play, Volume2, ShieldCheck, RefreshCw, Layers, CheckCircle2, Sliders, Settings, 
  Sparkles, Speech, Music, FileText, Bot, BrainCircuit, Mic, Loader2,
  AlignLeft, AlignCenter, AlignRight, Type, Palette, Bold, Trash2
} from 'lucide-react';

interface PropertiesPanelProps {
  selectedClip: TimelineClip | null;
  onUpdateClip: (clip: TimelineClip) => void;
  onDeleteClip?: (clipId: string) => void;
  onApplySpeechToTextCaptions?: (textContext: string, sendTimelineClips?: boolean) => void;
  onAddGeneratedVoiceClip?: (voiceText: string, voiceName: string, durationEstimate: number, audioBase64?: string, targetTrackId?: 'audio' | 'music') => void;
  onApplyBeatSync?: (bpm: number, cuts: Array<{ clipIndex: number, cutAtTime: number }>) => void;
  clipsCount?: number;
}

const COLOR_FILTERS = [
  { id: 'none', label: 'Normal' },
  { id: 'warm', label: 'Warm Sunlight' },
  { id: 'cool', label: 'Matrix Cool' },
  { id: 'mono', label: 'Vintage Noir' }
];

export default function PropertiesPanel({ 
  selectedClip, 
  onUpdateClip,
  onDeleteClip,
  onApplySpeechToTextCaptions,
  onAddGeneratedVoiceClip,
  onApplyBeatSync,
  clipsCount
}: PropertiesPanelProps) {
  // Local AI parameters
  const [captionPrompt, setCaptionPrompt] = useState('In a world of simplicity, professional tools bring high-fidelity creativity at full scale.');
  const [voiceText, setVoiceText] = useState('Explore the serene mountain lakes and forest corridor routes.');
  const [voiceSpeaker, setVoiceSpeaker] = useState('Aria');

  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isSyncingMusic, setIsSyncingMusic] = useState(false);

  if (!selectedClip) {
    return (
      <div className="w-full h-full border-l border-purple-500/10 bg-[#06070a]/90 text-slate-400 p-6 flex flex-col justify-center items-center text-center space-y-3">
        <Sliders className="h-10 w-10 text-slate-600 animate-pulse" />
        <div>
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">No Clip Selected</div>
          <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
            Select a clip on the timeline below to customize its transformation, audio level, speed, or color filters.
          </p>
        </div>
      </div>
    );
  }

  const handleLocalGenerateCaptions = async () => {
    if (!onApplySpeechToTextCaptions) return;
    setIsGeneratingCaptions(true);
    try {
      // Set second parameter to true to generate based on actual video dialogues and audio tracks
      await onApplySpeechToTextCaptions(captionPrompt, true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  const handleLocalGenerateVoice = async () => {
    if (!onAddGeneratedVoiceClip) return;
    setIsGeneratingVoice(true);
    try {
      const response = await fetch('/api/ai/voice-over', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: voiceText,
          voice: voiceSpeaker,
          emotion: 'cheerful'
        })
      });
      const data = await response.json();
      const duration = Math.max(3, Math.round(voiceText.length / 15));
      onAddGeneratedVoiceClip(voiceText, voiceSpeaker, duration, data.audio);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const handleLocalMusicSync = async () => {
    if (!onApplyBeatSync) return;
    setIsSyncingMusic(true);
    try {
      const response = await fetch('/api/ai/music-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          musicItemName: 'Background Music Synth',
          videoClipsCount: clipsCount || 3
        })
      });
      const data = await response.json();
      onApplyBeatSync(data.bpm, data.cutsSuggested);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncingMusic(false);
    }
  };

  const handleChange = (key: keyof TimelineClip, value: any) => {
    onUpdateClip({
      ...selectedClip,
      [key]: value
    });
  };

  const handleToggle = (key: keyof TimelineClip) => {
    onUpdateClip({
      ...selectedClip,
      [key]: !selectedClip[key]
    });
  };

  return (
    <div className="w-full border-l border-purple-500/15 bg-slate-950/95 text-slate-200 text-xs text-left h-full flex flex-col overflow-y-auto">
      
      {/* Property Tabs Header - Video, Audio, Text, Effects, Adjust */}
      <div className="grid grid-cols-5 border-b border-purple-500/10 bg-black/40 font-mono text-[10px] font-bold text-slate-400">
        {['video', 'audio', 'text', 'effects', 'adjust'].map((tab) => {
          const isCompatible = 
            (tab === 'audio' && (selectedClip.trackId === 'audio' || selectedClip.trackId === 'music' || selectedClip.trackId === 'video')) ||
            (tab === 'text' && selectedClip.trackId === 'text') ||
            (tab === 'video' && (selectedClip.trackId === 'video' || selectedClip.trackId === 'overlay')) ||
            (tab === 'effects') || (tab === 'adjust');
            
          return (
            <button
              key={tab}
              className={`py-3 text-center capitalize border-b gap-1 transition ${
                isCompatible
                  ? 'text-purple-400 border-purple-500 bg-[#08090f]/10'
                  : 'text-slate-600 border-transparent hover:text-slate-500'
              }`}
              disabled={!isCompatible}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="p-4 space-y-5 flex-1 overflow-y-auto pb-8">
        
        {/* TIME STRETCH & RANGE PARAMS */}
        <div className="bg-[#0a0c16] border border-purple-500/15 p-3.5 rounded-lg space-y-3 shadow-[0_0_15px_rgba(124,58,237,0.05)]">
          <div className="flex items-center justify-between text-slate-300">
            <span className="font-extrabold text-[10px] uppercase tracking-wider font-mono text-purple-400 font-bold">Layer Range & Stretch</span>
            <span className="text-[10px] bg-purple-950/40 text-purple-300 font-mono font-bold px-1.5 py-0.5 rounded capitalize">
              {selectedClip.trackId}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-3.5 text-[10px] font-mono">
            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-black">Start Time (s)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={parseFloat(selectedClip.start.toFixed(2))}
                onChange={(e) => handleChange('start', Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 focus:border-purple-500/40 text-center font-bold"
              />
            </div>
            <div className="space-y-1">
              <span className="text-slate-500 uppercase font-black">Duration (s)</span>
              <input
                type="number"
                step="0.1"
                min="0.2"
                value={parseFloat(selectedClip.duration.toFixed(2))}
                onChange={(e) => handleChange('duration', Math.max(0.2, parseFloat(e.target.value) || 0.2))}
                className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 focus:border-[#7c3aed] text-center font-bold"
              />
            </div>
          </div>

          {/* Quick Stretch Sliders */}
          <div className="space-y-1.5 pt-1.5">
            <div className="flex justify-between text-[9px] text-slate-400 uppercase tracking-widest font-mono font-bold">
              <span>Stretch Duration</span>
              <span className="text-purple-300 font-extrabold">{selectedClip.duration.toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={30.0}
              step={0.1}
              value={selectedClip.duration}
              onChange={(e) => handleChange('duration', parseFloat(e.target.value))}
              className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
            />
          </div>

          {/* Delete Segment button */}
          {onDeleteClip && (
            <div className="pt-2 border-t border-purple-500/10">
              <button
                onClick={() => {
                  if (window.confirm("Are you sure you want to delete this segment?")) {
                    onDeleteClip(selectedClip.id);
                  }
                }}
                className="w-full py-1.5 rounded bg-red-950/20 hover:bg-red-900/30 border border-red-500/20 hover:border-red-500/40 text-red-300 font-bold font-mono text-[9px] tracking-wider uppercase transition flex items-center justify-center gap-1 cursor-pointer"
                title="Delete Selected Clip Layer Segment"
              >
                <Trash2 className="h-3 w-3 text-red-500" /> Delete Segment Layer
              </button>
            </div>
          )}
        </div>
        
        {/* 🤖 AI PRO VIDEO CO-PILOT ACTIONS */}
        {selectedClip.trackId === 'video' && (
          <div className="bg-purple-950/15 border border-purple-500/20 p-3 rounded-lg space-y-4 shadow-[0_0_15px_rgba(124,58,237,0.1)]">
            <div className="flex items-center gap-1.5 text-purple-300 font-bold tracking-wide">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="uppercase text-[10px] font-mono">AI Clip Magic Assistant</span>
            </div>

            {/* 1. Subtitles / Captions section */}
            <div className="space-y-1.5 border-t border-purple-500/10 pt-2.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1 font-semibold text-[10px]"><FileText className="h-3 w-3 text-purple-400" /> Captions / Subtitles</span>
              </div>
              <input
                type="text"
                value={captionPrompt}
                onChange={(e) => setCaptionPrompt(e.target.value)}
                placeholder="Enter caption text context..."
                className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 text-[10px] min-h-[24px]"
              />
              <button
                onClick={handleLocalGenerateCaptions}
                disabled={isGeneratingCaptions || !onApplySpeechToTextCaptions}
                className="w-full py-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-semibold transition flex items-center justify-center gap-1 cursor-pointer text-[10.5px]"
              >
                {isGeneratingCaptions ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Auto-generating subtitles...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    <span>Auto-Generate Captions</span>
                  </>
                )}
              </button>
            </div>

            {/* 2. AI Voice Over synthesis section */}
            <div className="space-y-1.5 border-t border-purple-500/10 pt-2.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1 font-semibold text-[10px]"><Mic className="h-3 w-3 text-purple-400" /> Voice-over Narration</span>
                <select
                  value={voiceSpeaker}
                  onChange={(e) => setVoiceSpeaker(e.target.value)}
                  className="bg-[#030307] border border-purple-500/10 py-0.5 px-1 rounded text-[9.5px]"
                >
                  <option value="Aria">Speaker Aria</option>
                  <option value="Kore">Speaker Kore</option>
                  <option value="Hestia">Speaker Hestia</option>
                </select>
              </div>
              <input
                type="text"
                value={voiceText}
                onChange={(e) => setVoiceText(e.target.value)}
                placeholder="Script voice over..."
                className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 text-[10px] min-h-[24px]"
              />
              <button
                onClick={handleLocalGenerateVoice}
                disabled={isGeneratingVoice || !onAddGeneratedVoiceClip}
                className="w-full py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition flex items-center justify-center gap-1 cursor-pointer text-[10.5px]"
              >
                {isGeneratingVoice ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Synthesizing voiceover...</span>
                  </>
                ) : (
                  <>
                    <Bot className="h-3 w-3" />
                    <span>Auto-Generate Voiceover</span>
                  </>
                )}
              </button>
            </div>

            {/* 3. AI Beat Music Sync */}
            <div className="space-y-1.5 border-t border-purple-500/10 pt-2.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-1 font-semibold text-[10px]"><Music className="h-3 w-3 text-purple-400" /> Music Sync Clips Cuts</span>
              </div>
              <button
                onClick={handleLocalMusicSync}
                disabled={isSyncingMusic || !onApplyBeatSync}
                className="w-full py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold transition flex items-center justify-center gap-1 cursor-pointer text-[10.5px]"
              >
                {isSyncingMusic ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Aligning and syncing cuts...</span>
                  </>
                ) : (
                  <>
                    <BrainCircuit className="h-3 w-3" />
                    <span>Auto-Align to Music Beats</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* SECTION 1: TRANSFORM (FOR VIDEO) */}
        {(selectedClip.trackId === 'video' || selectedClip.trackId === 'overlay') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Transform</span>
              <button 
                onClick={() => onUpdateClip({
                  ...selectedClip,
                  scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false
                })}
                className="text-purple-400 hover:text-purple-300 font-mono text-[9px] flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="h-2.5 w-2.5" /> RESET
              </button>
            </div>

            {/* Scale Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>Scale</span>
                <span className="text-purple-300">{selectedClip.scale}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={250}
                value={selectedClip.scale}
                onChange={(e) => handleChange('scale', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-2 gap-3 font-mono text-[10px]">
              <div className="space-y-1">
                <span className="text-slate-500 uppercase">Position X (px)</span>
                <input
                  type="number"
                  value={selectedClip.x}
                  onChange={(e) => handleChange('x', Number(e.target.value))}
                  className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 text-center"
                />
              </div>
              <div className="space-y-1">
                <span className="text-slate-500 uppercase">Position Y (px)</span>
                <input
                  type="number"
                  value={selectedClip.y}
                  onChange={(e) => handleChange('y', Number(e.target.value))}
                  className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 text-center"
                />
              </div>
            </div>

            {/* Rotation and Flip */}
            <div className="grid grid-cols-2 gap-3 items-center pt-1">
              <div className="space-y-1 font-mono text-[10px]">
                <span className="text-slate-500 uppercase">Rotation (°)</span>
                <input
                  type="number"
                  value={selectedClip.rotation}
                  onChange={(e) => handleChange('rotation', Number(e.target.value))}
                  className="w-full bg-[#030307] border border-purple-500/10 text-white rounded p-1.5 text-center"
                  min={0}
                  max={360}
                />
              </div>
              <div className="space-y-1">
                <span className="text-slate-500 font-mono uppercase text-[10px]">Flip</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleToggle('flipH')}
                    className={`py-1 rounded border text-[10px] font-bold text-center transition cursor-pointer ${
                      selectedClip.flipH ? 'border-purple-600 bg-purple-600/10 text-purple-300' : 'border-slate-800 bg-slate-900/40 text-slate-400'
                    }`}
                  >
                    H-Flip
                  </button>
                  <button
                    onClick={() => handleToggle('flipV')}
                    className={`py-1 rounded border text-[10px] font-bold text-center transition cursor-pointer ${
                      selectedClip.flipV ? 'border-purple-600 bg-purple-600/10 text-purple-300' : 'border-slate-800 bg-slate-900/40 text-slate-400'
                    }`}
                  >
                    V-Flip
                  </button>
                </div>
              </div>
            </div>

            {/* Crop Aspect Ratio representation Override Options */}
            <div className="space-y-1.5 pt-2 border-t border-purple-500/5 font-mono text-[10px]">
              <span className="text-slate-500 uppercase tracking-wider block">Crop / Canvas Aspect Ratio representation</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => handleChange('aspectRatio', '16:9')}
                  className={`py-1 rounded border-2 text-[10px] font-extrabold text-center transition cursor-pointer ${
                    selectedClip.aspectRatio === '16:9' || !selectedClip.aspectRatio ? 'border-purple-600 bg-purple-600/15 text-purple-300 font-bold' : 'border-slate-800 bg-slate-900/40 text-slate-500'
                  }`}
                  title="Force clip to Landscape 16:9 widescreen orientation"
                >
                  Landscape (16:9)
                </button>
                <button
                  onClick={() => handleChange('aspectRatio', '9:16')}
                  className={`py-1 rounded border-2 text-[10px] font-extrabold text-center transition cursor-pointer ${
                    selectedClip.aspectRatio === '9:16' ? 'border-indigo-500 bg-indigo-950/25 text-indigo-300 font-bold' : 'border-slate-800 bg-slate-900/40 text-slate-500'
                  }`}
                  title="Force clip to Portrait 9:16 phone orientation"
                >
                  Portrait (9:16)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI LIPS SYNC MOUTH PLACEMENT SETTINGS */}
        {selectedClip.isTalkingCharacter && (
          <div className="space-y-3.5 pt-3 border-t border-purple-500/15 bg-purple-950/10 p-3 rounded-lg border border-purple-500/10 animate-in fade-in duration-300">
            <div className="flex items-center gap-1.5 text-purple-400">
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span className="font-bold text-[11px] uppercase tracking-wider text-purple-300">AI Lip Sync Calibration</span>
            </div>
            <p className="text-[9.5px] text-slate-400 leading-normal">
              Fine-tune the horizontal (X) and vertical (Y) coordinates of the talking mouth puppet on your imported character face.
            </p>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Mouth Horizontal (X)</span>
                <span className="text-purple-300">{(selectedClip.mouthX ?? 50)}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={selectedClip.mouthX ?? 50}
                onChange={(e) => handleChange('mouthX', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Mouth Vertical (Y)</span>
                <span className="text-purple-300">{(selectedClip.mouthY ?? 62)}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={selectedClip.mouthY ?? 62}
                onChange={(e) => handleChange('mouthY', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Mouth Sizing Scale</span>
                <span className="text-purple-300">{(selectedClip.mouthScale ?? 1.0).toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                value={Math.round((selectedClip.mouthScale ?? 1.0) * 10)}
                onChange={(e) => handleChange('mouthScale', Number(e.target.value) / 10)}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* COMPOSITING SECTION (OPACITY, BLEND MODE) */}
        {(selectedClip.trackId === 'video' || selectedClip.trackId === 'overlay') && (
          <div className="space-y-3.5 pt-2 border-t border-purple-500/10">
            <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Compositing</span>
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>Opacity</span>
                <span className="text-purple-300">{selectedClip.opacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={selectedClip.opacity}
                onChange={(e) => handleChange('opacity', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-slate-500 font-mono text-[10px] uppercase">Blend Mode</span>
              <select
                value={selectedClip.blendMode}
                onChange={(e) => handleChange('blendMode', e.target.value)}
                className="w-full bg-[#030307] border border-slate-900 text-slate-300 p-2 rounded outline-none focus:border-purple-500/40"
              >
                <option value="normal">Normal</option>
                <option value="multiply">Multiply</option>
                <option value="screen">Screen</option>
                <option value="overlay">Overlay</option>
                <option value="darken">Darken</option>
                <option value="lighten">Lighten</option>
              </select>
            </div>
          </div>
        )}

        {/* SECTION 2: AUDIO AND MUSIC */}
        {(selectedClip.trackId === 'audio' || selectedClip.trackId === 'music' || selectedClip.trackId === 'video') && (
          <div className="space-y-3.5 pt-2 border-t border-purple-500/10">
            <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Audio Properties</span>
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>Volume</span>
                <span className="text-purple-300">{selectedClip.volume}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-slate-400" />
                <input
                  type="range"
                  min={0}
                  max={130}
                  value={selectedClip.volume}
                  onChange={(e) => handleChange('volume', Number(e.target.value))}
                  className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* TEXT LAYER SPECIFIC SUBTITLE WRITING BOX */}
        {selectedClip.trackId === 'text' && (
          <div className="space-y-4 pt-2 border-t border-purple-500/10">
            <div>
              <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Text & Caption Content</span>
              <div className="space-y-1.5 mt-2">
                <textarea
                  value={selectedClip.captionText || ''}
                  onChange={(e) => handleChange('captionText', e.target.value)}
                  className="w-full bg-[#030307] border border-purple-500/10 rounded p-2.5 outline-none focus:border-purple-500/40 font-semibold text-slate-200 text-xs min-h-[70px]"
                  placeholder="Type overlay text..."
                />
              </div>
            </div>

            {/* Typography Styles */}
            <div className="space-y-3">
              <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block border-b border-purple-500/10 pb-1">Caption Styling</span>
              
              {/* Font Size Selector */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span className="flex items-center gap-1"><Type className="h-3 w-3" /> Font Size</span>
                  <span className="text-purple-300">{selectedClip.textSize !== undefined ? selectedClip.textSize : 12}px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={36}
                  step={1}
                  value={selectedClip.textSize !== undefined ? selectedClip.textSize : 12}
                  onChange={(e) => handleChange('textSize', Number(e.target.value))}
                  className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
                />
              </div>

              {/* Font Weight & Family */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono">Weight</span>
                  <select
                    value={selectedClip.textWeight || 'bold'}
                    onChange={(e) => handleChange('textWeight', e.target.value)}
                    className="w-full bg-[#030307] border border-purple-500/10 rounded p-1.5 font-mono text-[10px] text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="normal">Normal</option>
                    <option value="semibold">Semibold</option>
                    <option value="bold">Bold</option>
                    <option value="extrabold">Extra Bold</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-mono">Font Family</span>
                  <select
                    value={selectedClip.textFont || 'sans'}
                    onChange={(e) => handleChange('textFont', e.target.value)}
                    className="w-full bg-[#030307] border border-purple-500/10 rounded p-1.5 font-mono text-[10px] text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="sans">Sans (Inter)</option>
                    <option value="mono">Mono (Space)</option>
                    <option value="serif">Serif (Editorial)</option>
                    <option value="display">Display (Modern)</option>
                  </select>
                </div>
              </div>

              {/* Align & Color controls Row */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] text-slate-400 font-mono">Alignment</span>
                <div className="grid grid-cols-3 gap-1 bg-[#030307] p-1 rounded border border-purple-500/10">
                  {(['left', 'center', 'right'] as const).map((align) => {
                    const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                    const isActive = (selectedClip.textAlign || 'center') === align;
                    return (
                      <button
                        key={align}
                        onClick={() => handleChange('textAlign', align)}
                        className={`py-1 flex justify-center items-center rounded transition cursor-pointer ${
                          isActive ? 'bg-purple-600/20 text-purple-300 border border-purple-500/25' : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                        title={`Align ${align}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Colors Picker */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <Palette className="h-3 w-3" /> Text Color
                  </span>
                  <div className="flex gap-1.5 items-center">
                    <input 
                      type="color" 
                      value={selectedClip.textColor || '#ffffff'}
                      onChange={(e) => handleChange('textColor', e.target.value)}
                      className="w-6 h-6 rounded bg-transparent border border-purple-500/15 cursor-pointer overflow-hidden p-0"
                    />
                    <span className="font-mono text-[10px] text-slate-400 uppercase">
                      {selectedClip.textColor || '#ffffff'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    Backdrop Style
                  </span>
                  <select
                    value={selectedClip.textBgColor || 'rgba(0,0,0,0.75)'}
                    onChange={(e) => handleChange('textBgColor', e.target.value)}
                    className="w-full bg-[#030307] border border-purple-500/10 rounded p-1.5 font-mono text-[10px] text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="transparent">Transparent</option>
                    <option value="rgba(0,0,0,0.4)">Dim Mask (40%)</option>
                    <option value="rgba(0,0,0,0.75)">Dark Box (75%)</option>
                    <option value="rgba(15,10,25,0.85)">Purple Tint (85%)</option>
                    <option value="#000000">Solid Black</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: CLIP PLAYBACK SPEED */}
        <div className="space-y-3.5 pt-2 border-t border-purple-500/10">
          <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Speed Control</span>
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-[10px] text-slate-400">
              <span>Speed Coefficient</span>
              <span className="text-purple-300">{selectedClip.speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={4.0}
              step={0.05}
              value={selectedClip.speed}
              onChange={(e) => handleChange('speed', Number(e.target.value))}
              className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
            />
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[0.5, 1.0, 2.0, 4.0].map(s => (
              <button
                key={s}
                onClick={() => handleChange('speed', s)}
                className={`py-1 rounded font-mono text-[9px] border transition cursor-pointer ${
                  selectedClip.speed === s ? 'border-purple-600 bg-purple-600/10 text-purple-300' : 'border-slate-800 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* SECTION 4: COLOR ADJUSTMENTS / FILTERS */}
        <div className="space-y-3.5 pt-2 border-t border-purple-500/10">
          <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider">Cinematic Filters</span>
          <div className="grid grid-cols-2 gap-1.5">
            {COLOR_FILTERS.map(item => (
              <button
                key={item.id}
                onClick={() => handleChange('colorFilter', item.id)}
                className={`p-2 rounded border text-left transition text-[10px] font-medium cursor-pointer ${
                  selectedClip.colorFilter === item.id
                    ? 'border-purple-600 bg-purple-600/10 text-slate-100'
                    : 'border-slate-800 bg-[#06070a]/40 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* SECTION 4.5: GRANULAR COLOR ADJUSTMENTS */}
        {(selectedClip.trackId === 'video' || selectedClip.trackId === 'overlay') && (
          <div className="space-y-3 pt-2 border-t border-purple-500/10">
            <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
              Granular Contrast & Tone
            </span>
            
            {/* Brightness slider */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Brightness</span>
                <span className="text-purple-300">
                  {selectedClip.brightness !== undefined ? selectedClip.brightness : 100}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={selectedClip.brightness !== undefined ? selectedClip.brightness : 100}
                onChange={(e) => handleChange('brightness', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            {/* Contrast slider */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Contrast</span>
                <span className="text-purple-300">
                  {selectedClip.contrast !== undefined ? selectedClip.contrast : 100}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={selectedClip.contrast !== undefined ? selectedClip.contrast : 100}
                onChange={(e) => handleChange('contrast', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            {/* Saturation slider */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Saturation</span>
                <span className="text-purple-300">
                  {selectedClip.saturation !== undefined ? selectedClip.saturation : 100}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={selectedClip.saturation !== undefined ? selectedClip.saturation : 100}
                onChange={(e) => handleChange('saturation', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>

            {/* Blur/Smoothness slider */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[9.5px] text-slate-400">
                <span>Noise Filter (Soft Blur)</span>
                <span className="text-purple-300">
                  {selectedClip.blur !== undefined ? selectedClip.blur : 0}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={selectedClip.blur !== undefined ? selectedClip.blur : 0}
                onChange={(e) => handleChange('blur', Number(e.target.value))}
                className="w-full accent-purple-500 h-1 bg-[#10111a] rounded-lg cursor-pointer"
              />
            </div>
          </div>
        )}



      </div>
    </div>
  );
}
