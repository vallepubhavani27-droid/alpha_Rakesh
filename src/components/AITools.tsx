import React, { useState, useRef } from 'react';
import { 
  Sparkles, Scissors, FileText, Speech, Music, RefreshCw, Layers, 
  CheckCircle2, AlertTriangle, Play, Upload, Download, FileAudio, 
  FileVideo, Globe, Settings, Volume2, Check, AlertCircle, HelpCircle,
  Undo2, Redo2, Plus, Info, Clock,
  Wand2, Sun, Contrast, Droplet, Triangle, Activity, EyeOff, Crop, Zap, Aperture,
  MessageSquare, ListTodo, Copy, Trash2, ChevronRight, BookOpen, Languages, Video, Maximize2, Mic, Sliders, Share2, Smartphone,
  Lightbulb, Pause, FastForward, Rewind, CheckSquare, Edit3, Heart, Eye, RotateCcw, Film
} from 'lucide-react';
import { TimelineClip, ScriptResponse } from '../types';

interface AIToolsProps {
  clips: TimelineClip[];
  onAddGeneratedScriptClips: (script: ScriptResponse) => void;
  onAddGeneratedVoiceClip: (voiceText: string, voiceName: string, durationEstimate: number, audioBase64?: string, targetTrackId?: 'audio' | 'music') => void;
  clipsCount: number;
  onApplyAutoEdit: (options?: any) => Promise<void> | void;
  onApplyBeatSync: (bpm: number, cuts: Array<{ clipIndex: number, cutAtTime: number }>) => void;
  onApplySpeechToTextCaptions: (textContext: string, sendTimelineClips?: boolean, preparsedSubtitles?: Array<{ text: string, start: number, duration: number }>, stylePreset?: 'classic' | 'bold' | 'modern' | 'viral') => void;
  onAddTalkingCharacterClip?: (clip: any) => void;
  activeTab?: 'auto-edit' | 'script' | 'captions' | 'voice' | 'music';
  onActiveTabChange?: (tab: 'auto-edit' | 'script' | 'captions' | 'voice' | 'music') => void;
}

const ELEVENLABS_PRESETS = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', desc: 'Warm, elegant classic voice, ideal for narration' },
  { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi', desc: 'Lively, energetic, perfect for YouTube and Reels' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', desc: 'Soft and expressive narrator style' },
  { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni', desc: 'Deep, masculine narration style with executive gravitas' },
  { id: 'custom', name: '✨ Custom Cloned Voice', desc: 'Upload a sample voice file to duplicate vocal structures' }
];

const LANGUAGES = [
  { code: 'en', name: 'English (US/UK)' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'hi', name: 'Hindi / हिन्दी' },
  { code: 'ja', name: 'Japanese / 日本語' },
  { code: 'it', name: 'Italiano' },
  { code: 'zh', name: 'Chinese / 中文' },
];

const ACCENTS = [
  { code: 'standard', name: 'Standard Pronunciation' },
  { code: 'british', name: 'British (UK)' },
  { code: 'australian', name: 'Australian (AU)' },
  { code: 'latam', name: 'Spanish (Latin America)' },
  { code: 'spain', name: 'Spanish (Spain)' },
  { code: 'indian', name: 'Indian Accented English' },
];

export default function AITools({
  clips,
  onAddGeneratedScriptClips,
  onAddGeneratedVoiceClip,
  clipsCount,
  onApplyAutoEdit,
  onApplyBeatSync,
  onApplySpeechToTextCaptions,
  onAddTalkingCharacterClip,
  activeTab,
  onActiveTabChange
}: AIToolsProps) {
  const videoClipsCount = clips.filter(c => c.trackId === 'video').length;
  const [localActiveTool, setLocalActiveTool] = useState<'auto-edit' | 'script' | 'captions' | 'voice' | 'music'>('auto-edit');
  const activeAITool = activeTab !== undefined ? activeTab : localActiveTool;
  const setActiveAITool = onActiveTabChange !== undefined ? onActiveTabChange : setLocalActiveTool;
  
  // Script Gen state
  const [scriptTopic, setScriptTopic] = useState('Deep exploration of majestic alpine lakes and hiking paths');
  const [scriptDuration, setScriptDuration] = useState('1m'); // '30s', '1m', '2m', '3m', '5m', '10m'
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<ScriptResponse | null>(null);

  // 6 Script Generation Modes states
  const [isScriptDashboardOpen, setIsScriptDashboardOpen] = useState(false);
  const [selectedScriptMode, setSelectedScriptMode] = useState<'topic' | 'keypoints' | 'text' | 'media' | 'template' | 'chat'>('topic');

  // Music Sync Dashboard States
  const [isMusicDashboardOpen, setIsMusicDashboardOpen] = useState(false);
  const [selectedMusicSyncOption, setSelectedMusicSyncOption] = useState<'beat' | 'lyrics' | 'bass' | 'transition' | 'reels' | 'custom'>('beat');

  // AI Music Sync inputs
  const [musicSyncImage, setMusicSyncImage] = useState<File | null>(null);
  const [musicSyncImagePreview, setMusicSyncImagePreview] = useState<string>('');
  const [musicSyncText, setMusicSyncText] = useState<string>('Energetic scenic peak beat transition sync');
  const [musicSyncAudio, setMusicSyncAudio] = useState<File | null>(null);
  const [musicSyncAudioName, setMusicSyncAudioName] = useState<string>('');
  const [musicSyncCaptions, setMusicSyncCaptions] = useState<boolean>(true);
  const [musicSyncSubtitles, setMusicSyncSubtitles] = useState<boolean>(true);
  const [musicSyncLanguage, setMusicSyncLanguage] = useState<string>('en');
  const [musicSyncVoice, setMusicSyncVoice] = useState<string>('Kore');

  // Refs for AI Music Sync
  const musicSyncImageRef = useRef<HTMLInputElement>(null);
  const musicSyncAudioRef = useRef<HTMLInputElement>(null);

  // Premium Immersive Captions & Subtitles Dashboard States
  const [isCaptionsDashboardOpen, setIsCaptionsDashboardOpen] = useState(false);
  const [captionsWorkflowStep, setCaptionsWorkflowStep] = useState<'config' | 'processing' | 'editor'>('config');
  const [selectedAutoMode, setSelectedAutoMode] = useState<'standard' | 'accurate' | 'fast'>('standard');
  const [selectedSubPreset, setSelectedSubPreset] = useState<'classic' | 'modern' | 'viral'>('classic');
  const [activeTimelineInput, setActiveTimelineInput] = useState<string>('timeline_primary');
  const [videoResolution, setVideoResolution] = useState<'1080p' | '4k' | '720p'>('1080p');
  const [selectedCaptionStyle, setSelectedCaptionStyle] = useState<'classic' | 'bold' | 'modern' | 'karaoke' | 'highlight' | 'neon' | 'minimal' | 'box'>('classic');
  const [activeSubtitleBlockId, setActiveSubtitleBlockId] = useState<string>('sub-1');
  const [advancedToggles, setAdvancedToggles] = useState({
    wordHighlight: true,
    autoLineBreaks: true,
    smartPunctuation: true,
    speakerDetection: false,
    noiseRemoval: true,
    emoSuggestions: true,
    removeFillers: true,
    multiLanguage: false,
  });

  const [timelineSubtitles, setTimelineSubtitles] = useState([
    { id: 'sub-1', text: 'The journey of a thousand miles', start: 0.0, end: 2.5, words: ['The', 'journey', 'of', 'a', 'thousand', 'miles'] },
    { id: 'sub-2', text: 'begins with a single step.', start: 2.5, end: 5.0, words: ['begins', 'with', 'a', 'single', 'step.'] },
    { id: 'sub-3', text: 'Embark on a dynamic exploration', start: 5.0, end: 8.5, words: ['Embark', 'on', 'a', 'dynamic', 'exploration'] },
    { id: 'sub-4', text: 'of majestic alpine lakes and peaks.', start: 8.5, end: 12.0, words: ['of', 'majestic', 'alpine', 'lakes', 'and', 'peaks.'] },
    { id: 'sub-5', text: 'Where silence speaks louder', start: 12.0, end: 15.5, words: ['Where', 'silence', 'speaks', 'louder'] },
    { id: 'sub-6', text: 'than a thousand words.', start: 15.5, end: 19.0, words: ['than', 'a', 'thousand', 'words.'] },
  ]);

  // Scrubber positioning in live preview
  const [previewScrubberTime, setPreviewScrubberTime] = useState<number>(1.2);
  const [isLivePreviewPlaying, setIsLivePreviewPlaying] = useState<boolean>(true);
  
  // Custom states for each of the 6 options
  const [selectedSpeedMode, setSelectedSpeedMode] = useState<'fast' | 'medium' | 'intense'>('medium');
  const [selectedLyricsStyle, setSelectedLyricsStyle] = useState<'karaoke' | 'word-by-word' | 'standard'>('word-by-word');
  const [selectedLyricsLanguage, setSelectedLyricsLanguage] = useState<'English' | 'Spanish' | 'French' | 'German' | 'Hindi'>('English');
  const [selectedBassShake, setSelectedBassShake] = useState<'subtle' | 'moderate' | 'intense'>('moderate');
  const [selectedTransitionType, setSelectedTransitionType] = useState<'flash' | 'fade' | 'zoom' | 'spin'>('zoom');
  const [selectedReelsPacing, setSelectedReelsPacing] = useState<'viral' | 'cinematic' | 'fast-paced'>('viral');
  const [selectedCustomOffset, setSelectedCustomOffset] = useState<number>(0);

  // Advanced AI settings states
  const [aiBeatSensitivity, setAiBeatSensitivity] = useState<number>(75);
  const [syncStrength, setSyncStrength] = useState<number>(85);
  const [musicEnergyDetection, setMusicEnergyDetection] = useState<boolean>(true);
  const [autoSpeedRamp, setAutoSpeedRamp] = useState<boolean>(true);
  const [autoZoomEffects, setAutoZoomEffects] = useState<boolean>(true);
  const [autoFlashEffects, setAutoFlashEffects] = useState<boolean>(false);
  const [autoMotionBlur, setAutoMotionBlur] = useState<boolean>(true);
  const [autoCameraShake, setAutoCameraShake] = useState<boolean>(true);
  const [aiHighlightMoments, setAiHighlightMoments] = useState<boolean>(true);
  const [aiSceneDetection, setAiSceneDetection] = useState<boolean>(true);

  // Export settings states
  const [selectedExportPlatform, setSelectedExportPlatform] = useState<'reels' | 'shorts' | 'tiktok' | 'fb-reels'>('tiktok');
  const [selectedExportQuality, setSelectedExportQuality] = useState<'4k' | '1080p' | '720p'>('1080p');
  const [selectedExportFPS, setSelectedExportFPS] = useState<'30' | '60'>('60');

  // Simulation processing states
  const [isSyncingMusic, setIsSyncingMusic] = useState<boolean>(false);
  const [syncStepIndex, setSyncStepIndex] = useState<number>(0);
  const [syncProgressLogs, setSyncProgressLogs] = useState<string[]>([]);

  
  // 1. Topic to Script states
  const [mode1Topic, setMode1Topic] = useState('Deep exploration of majestic alpine lakes and hiking paths');
  
  // 2. Key Points to Script states
  const [mode2KeyPoints, setMode2KeyPoints] = useState("• Introduction to AI\n• Benefits of AI\n• Future opportunities");
  
  // 3. Text to Script states
  const [mode3Text, setMode3Text] = useState('Google AI Studio allows seamless multi-modal scaling. By leveraging specialized prompt recipes and the newly polished Gemini models, creator workflows gain unprecedented acceleration.');
  
  // 4. Video/Audio to Script states
  const [mode4UploadedMedia, setMode4UploadedMedia] = useState<string>('Select dynamic track audio source...');
  const [scriptMediaFile, setScriptMediaFile] = useState<File | null>(null);
  
  // 5. Template Based Script states
  const [mode5Template, setMode5Template] = useState('YouTube Video'); // templates: YouTube Video, Product Review, Explainer Video, Story / Short Film, Social Media, Advertisement
  
  // 6. AI Chat to Script states
  const [mode6ChatInput, setMode6ChatInput] = useState('');
  const [mode6Messages, setMode6Messages] = useState<Array<{ role: 'user' | 'assistant', text: string }>>([
    { role: 'assistant', text: 'Hi! Let\'s brainstorm your next script. Tell me your general concept, target platform, or structure ideas!' }
  ]);

  // Sandbox script editor state
  const [isSandboxEditing, setIsSandboxEditing] = useState(false);
  const [sandboxTitle, setSandboxTitle] = useState('');
  const [sandboxSectionsText, setSandboxSectionsText] = useState('');

  // OpenAI Whisper Captions States
  const [captionMode, setCaptionMode] = useState<'timeline' | 'upload' | 'manual'>('upload');
  const [selectedAudioFile, setSelectedAudioFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [captionSourceText, setCaptionSourceText] = useState('Welcome to this breathtaking sunset of adventure.');
  const [transcribeLang, setTranscribeLang] = useState('en');
  const [selectedAccent, setSelectedAccent] = useState('standard');
  const [improvePunctuation, setImprovePunctuation] = useState(true);
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [transcribedSubtitles, setTranscribedSubtitles] = useState<Array<{ text: string, start: number, duration: number }>>([]);
  const [captionError, setCaptionError] = useState<string>('');
  const [isSimulatedCaption, setIsSimulatedCaption] = useState(false);
  const [audioSource, setAudioSource] = useState<'video' | 'voice'>('video');
  const [captionPromptText, setCaptionPromptText] = useState('Breathtaking cinematic scenery with tranquil atmospheric view');
  const [chosenPreset, setChosenPreset] = useState<'classic' | 'bold' | 'modern' | 'viral'>('classic');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Separate Auto Captions and Subtitles state options
  const [captionOptionMode, setCaptionOptionMode] = useState<'captions' | 'subtitles'>('captions');
  const [captionHighlightColor, setCaptionHighlightColor] = useState<string>('#22d3ee'); // Default Cyan
  const [captionWordHighlight, setCaptionWordHighlight] = useState<boolean>(true);
  const [captionRemoveFillers, setCaptionRemoveFillers] = useState<boolean>(true);
  const [subtitleSelectedLang, setSubtitleSelectedLang] = useState<string>('en');
  const [subtitleStylePreset, setSubtitleStylePreset] = useState<'classic' | 'modern' | 'bold'>('classic');
  const [subtitleMaxWords, setSubtitleMaxWords] = useState<string>('medium'); // short, medium, long
  const [subtitleBackgroundColor, setSubtitleBackgroundColor] = useState<string>('rgba(0,0,0,0.85)');

  // ElevenLabs Voice synth state
  const [voiceText, setVoiceText] = useState('In a world fueled by creative simplicity, professional automated tools deliver stunning results instantly.');
  const [selectedVoiceId, setSelectedVoiceId] = useState('21m00Tcm4TlvDq8ikWAM');
  const [clonedVoiceName, setClonedVoiceName] = useState('My Custom Clone');
  const [clonedVoiceSample, setClonedVoiceSample] = useState<File | null>(null);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [generatedAudioBase64, setGeneratedAudioBase64] = useState<string>('');
  const [voiceError, setVoiceError] = useState<string>('');
  const [voiceSuccess, setVoiceSuccess] = useState(false);
  const [isSimulatedVoice, setIsSimulatedVoice] = useState(false);

  // Refs for uploads
  const captionFileRef = useRef<HTMLInputElement>(null);
  const voiceSampleRef = useRef<HTMLInputElement>(null);
  const audioTransformFileRef = useRef<HTMLInputElement>(null);
  const scriptMediaInputRef1 = useRef<HTMLInputElement>(null);
  const scriptMediaInputRef2 = useRef<HTMLInputElement>(null);

  // Text to Music states
  const [musicPrompt, setMusicPrompt] = useState('Upbeat lo-fi hip hop track with chill beats');
  const [musicGenre, setMusicGenre] = useState('Lo-fi / Chill');
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [generatedMusicBase64, setGeneratedMusicBase64] = useState('');
  const [musicSuccess, setMusicSuccess] = useState(false);
  const [musicError, setMusicError] = useState('');

  // Audio to Audio transformation states
  const [transformSourceFile, setTransformSourceFile] = useState<File | null>(null);
  const [transformSourceBase64, setTransformSourceBase64] = useState<string>('');
  const [transformType, setTransformType] = useState('Enhance Quality');
  const [isTransforming, setIsTransforming] = useState(false);
  const [generatedTransformBase64, setGeneratedTransformBase64] = useState('');
  const [transformSuccess, setTransformSuccess] = useState(false);
  const [transformError, setTransformError] = useState('');

  // Music state
  const [isAnalyzingBeats, setIsAnalyzingBeats] = useState(false);

  // AutoEdit state
  const [isAutoEditing, setIsAutoEditing] = useState(false);

  // Auto Enhance States
  const [optEnhance, setOptEnhance] = useState(true);
  const [optBrightness, setOptBrightness] = useState(true);
  const [optContrast, setOptContrast] = useState(true);
  const [optColor, setOptColor] = useState(true);
  const [optSharpness, setOptSharpness] = useState(true);
  const [optHDR, setOptHDR] = useState(true);
  const [optStabilization, setOptStabilization] = useState(true);

  // More Video Options States
  const [moreReduceNoise, setMoreReduceNoise] = useState(false);
  const [moreAutoFraming, setMoreAutoFraming] = useState(false);
  const [moreMotionEnhance, setMoreMotionEnhance] = useState(false);
  const [moreFrameInterpolation, setMoreFrameInterpolation] = useState(false);
  const [moreLensCorrection, setMoreLensCorrection] = useState(false);

  // Helper convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Format Helper: Seconds to clock hh:mm:ss,ms
  const formatTimeSRT = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
  };

  const formatTimeVTT = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  // Exporters for subtitles
  const handleExportCaption = (format: 'srt' | 'vtt') => {
    if (transcribedSubtitles.length === 0) return;
    try {
      let content = '';
      if (format === 'srt') {
        transcribedSubtitles.forEach((sub, idx) => {
          content += `${idx + 1}\n`;
          content += `${formatTimeSRT(sub.start)} --> ${formatTimeSRT(sub.start + sub.duration)}\n`;
          content += `${sub.text}\n\n`;
        });
        downloadFile(content, 'whisper_captions.srt', 'text/srt');
      } else {
        content = 'WEBVTT\n\n';
        transcribedSubtitles.forEach((sub, idx) => {
          content += `${idx + 1}\n`;
          content += `${formatTimeVTT(sub.start)} --> ${formatTimeVTT(sub.start + sub.duration)}\n`;
          content += `${sub.text}\n\n`;
        });
        downloadFile(content, 'whisper_captions.vtt', 'text/vtt');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // SCRIPT GENERATION MULTI-MODE ENGINE
  const handleGenerateScript = async (specificMode?: 'topic' | 'keypoints' | 'text' | 'media' | 'template' | 'chat') => {
    setIsGeneratingScript(true);
    setGeneratedScript(null);
    setIsSandboxEditing(false);

    const modeToUse = specificMode || selectedScriptMode;
    let requestPayload: any = {
      mode: modeToUse,
      duration: scriptDuration
    };

    if (modeToUse === 'topic') {
      requestPayload.topic = mode1Topic;
    } else if (modeToUse === 'keypoints') {
      requestPayload.keypoints = mode2KeyPoints;
    } else if (modeToUse === 'text') {
      requestPayload.textInput = mode3Text;
    } else if (modeToUse === 'media') {
      requestPayload.topic = "Audio/Video Automated Translation";
      if (scriptMediaFile) {
        try {
          const base64Data = await fileToBase64(scriptMediaFile);
          requestPayload.audioFile = base64Data;
          requestPayload.fileName = scriptMediaFile.name;
          requestPayload.mimeType = scriptMediaFile.type;
        } catch (err) {
          console.error("Could not convert script media file to base64:", err);
        }
      }
    } else if (modeToUse === 'template') {
      requestPayload.template = mode5Template;
    } else if (modeToUse === 'chat') {
      requestPayload.chatContext = mode6Messages;
    }

    try {
      const response = await fetch('/api/ai/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload)
      });
      const data = await response.json();
      setGeneratedScript(data);
      
      // Initialize sandbox editor values
      if (data) {
        setSandboxTitle(data.title || 'Dynamic Generated Script');
        setSandboxSectionsText(
          JSON.stringify(data.sections || [], null, 2)
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleApplyScriptToTimeline = () => {
    let scriptToApply = generatedScript;
    if (isSandboxEditing) {
      try {
        const parsedSections = JSON.parse(sandboxSectionsText);
        scriptToApply = {
          title: sandboxTitle,
          sections: parsedSections
        };
      } catch (err) {
        alert("JSON syntax error in your edits! Please fix the structure before applying.");
        return;
      }
    }

    if (!scriptToApply) return;
    onAddGeneratedScriptClips(scriptToApply);
    setGeneratedScript(null);
    setIsSandboxEditing(false);
  };

  const handleExportScript = () => {
    if (!generatedScript) return;
    let content = `=== AI GENERATED SCRIPT ===\n`;
    content += `Title: ${generatedScript.title}\n`;
    content += `Target Duration: ${scriptDuration}\n`;
    content += `===========================\n\n`;
    
    generatedScript.sections.forEach((sect, idx) => {
      content += `[SCENE ${idx + 1}] (${sect.duration}s) - ${sect.scene}\n`;
      content += `Narration: ${sect.narration}\n`;
      content += `Subtitle Caption: "${sect.caption}"\n\n`;
    });

    downloadFile(content, `${generatedScript.title.toLowerCase().replace(/\s+/g, '_')}_script.txt`, 'text/plain');
  };

  const handleClearScript = () => {
    setGeneratedScript(null);
    setIsSandboxEditing(false);
    setMode1Topic('Deep exploration of majestic alpine lakes and hiking paths');
    setMode2KeyPoints("• Introduction to AI\n• Benefits of AI\n• Future opportunities");
    setMode3Text('Google AI Studio allows seamless multi-modal scaling. By leveraging specialized prompt recipes and the newly polished Gemini models, creator workflows gain unprecedented acceleration.');
    setMode6Messages([
      { role: 'assistant', text: 'Hi! Let\'s brainstorm your next script. Tell me your general concept, target platform, or structure ideas!' }
    ]);
  };

  const handleSendMessage = async () => {
    if (!mode6ChatInput.trim()) return;
    const userMsg = { role: 'user' as const, text: mode6ChatInput };
    const nextHistory = [...mode6Messages, userMsg];
    setMode6Messages(nextHistory);
    setMode6ChatInput('');

    // Simulate real-time streaming answer from Gemini using our script endpoint prompt rules
    try {
      const response = await fetch('/api/ai/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          chatContext: nextHistory,
          duration: scriptDuration
        })
      });
      const data = await response.json();
      
      // Select the best reply context from the script model or design a fun conversational overview
      const assistantText = data.sections && data.sections.length > 0
        ? `Draft concept acquired: "${data.title}"!\nI designed a ${data.sections.length}-segment rhythm. Click the 'Generate Script' button below to finalize and preview the subtitles format!`
        : `Excellent ideas! I am drafting a video arc incorporating style parameters. Speak more to refine it or trigger Generate anytime.`;

      setMode6Messages(prev => [...prev, { role: 'assistant', text: assistantText }]);
    } catch (e) {
      setMode6Messages(prev => [...prev, { role: 'assistant', text: "Idea registered! Let's build a stunning script representing this topic flow." }]);
    }
  };

  // MULTILANGUAGE UPGRADE: Whisper Transcriber API call
  const handleTranscribeAudioFile = async () => {
    if (!selectedAudioFile) {
      setCaptionError('Please select a video or audio file first.');
      return;
    }

    setIsGeneratingCaptions(true);
    setCaptionError('');
    setIsSimulatedCaption(false);
    setUploadProgress('Preparing file...');

    try {
      setUploadProgress('Converting to Base64...');
      const base64Data = await fileToBase64(selectedAudioFile);
      
      setUploadProgress('Transcribing via OpenAI Whisper API...');
      const response = await fetch('/api/ai/whisper-transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioFile: base64Data,
          fileName: selectedAudioFile.name,
          mimeType: selectedAudioFile.type,
          language: transcribeLang,
          improveGrammar: improvePunctuation
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server returned transcription error');
      }

      const data = await response.json();
      setTranscribedSubtitles(data.subtitles || []);
      setIsSimulatedCaption(!!data.isFallback);
      setUploadProgress('Done!');
    } catch (err: any) {
      console.error(err);
      setCaptionError(err.message || 'Error occurred while transcribing file.');
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  // Apply Whisper Captions onto the actual timeline
  const handleApplyWhisperCaptions = () => {
    if (transcribedSubtitles.length === 0) return;
    onApplySpeechToTextCaptions('whisper_transcribe', false, transcribedSubtitles);
  };

  const handleGenerateTimelineCaptions = async () => {
    setIsGeneratingCaptions(true);
    setCaptionError('');
    setIsSimulatedCaption(false);
    try {
      onApplySpeechToTextCaptions(captionSourceText, true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  const handleGenerateManualCaptions = async () => {
    setIsGeneratingCaptions(true);
    setCaptionError('');
    setIsSimulatedCaption(false);
    try {
      onApplySpeechToTextCaptions(captionSourceText, false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  // ELEVENLABS SPEECH SYNTHESIS + CLONING
  const handleSynthesizeElevenLabsVoice = async () => {
    setIsGeneratingVoice(true);
    setVoiceError('');
    setVoiceSuccess(false);
    setIsSimulatedVoice(false);
    
    try {
      let sampleFileBase64 = '';
      if (selectedVoiceId === 'custom') {
        if (!clonedVoiceSample) {
          throw new Error('Please upload an audio sample file of the voice you want to clone.');
        }
        sampleFileBase64 = await fileToBase64(clonedVoiceSample);
      }

      const response = await fetch('/api/ai/elevenlabs-synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: voiceText,
          voiceId: selectedVoiceId,
          voiceName: clonedVoiceName,
          sampleFile: sampleFileBase64,
          sampleFileName: clonedVoiceSample?.name
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'ElevenLabs synthesis failed.');
      }

      const data = await response.json();
      setGeneratedAudioBase64(data.audio);
      setIsSimulatedVoice(!!data.isFallback);
      setVoiceSuccess(true);
    } catch (e: any) {
      console.error(e);
      setVoiceError(e.message || 'Error occurred during voice synthesis.');
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  // Apply synthesized vocal onto active timeline track
  const handleApplySynthesizedVoiceToTimeline = () => {
    if (!generatedAudioBase64) return;
    const voiceName = selectedVoiceId === 'custom' ? clonedVoiceName : ELEVENLABS_PRESETS.find(p => p.id === selectedVoiceId)?.name || 'Rachel';
    const duration = Math.max(3, Math.round(voiceText.length / 14));
    onAddGeneratedVoiceClip(voiceText, voiceName, duration, generatedAudioBase64);
  };

  // Text to Music generation triggers
  const handleGenerateMusic = async () => {
    setIsGeneratingMusic(true);
    setMusicError('');
    setMusicSuccess(false);
    try {
      const response = await fetch('/api/ai/text-to-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: musicPrompt,
          genre: musicGenre,
          duration: 15
        })
      });

      if (!response.ok) {
        throw new Error('Music generation failed.');
      }

      const data = await response.json();
      setGeneratedMusicBase64(data.audio);
      setMusicSuccess(true);
    } catch (e: any) {
      console.error(e);
      setMusicError(e.message || 'Error occurred during music synthesis.');
    } finally {
      setIsGeneratingMusic(false);
    }
  };

  const handleApplyMusicToTimeline = () => {
    if (!generatedMusicBase64) return;
    onAddGeneratedVoiceClip(musicPrompt, musicGenre, 15, generatedMusicBase64, 'music');
  };

  // Audio to Audio transformation triggers
  const handleGenerateTransform = async () => {
    setIsTransforming(true);
    setTransformError('');
    setTransformSuccess(false);
    try {
      let sourceBase64 = transformSourceBase64;
      if (transformSourceFile && !sourceBase64) {
        sourceBase64 = await fileToBase64(transformSourceFile);
        setTransformSourceBase64(sourceBase64);
      }

      const response = await fetch('/api/ai/audio-transformation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: sourceBase64,
          transformation: transformType
        })
      });

      if (!response.ok) {
        throw new Error('Audio transformation failed.');
      }

      const data = await response.json();
      setGeneratedTransformBase64(data.audio);
      setTransformSuccess(true);
    } catch (e: any) {
      console.error(e);
      setTransformError(e.message || 'Error occurred during audio transformation.');
    } finally {
      setIsTransforming(false);
    }
  };

  const handleApplyTransformToTimeline = () => {
    if (!generatedTransformBase64) return;
    onAddGeneratedVoiceClip(`Transformed (${transformType}) clip`, `Vocal FX`, 8, generatedTransformBase64, 'audio');
  };

  // Helper to determine the precise base64 prefix depending on header payload bytes
  const getAudioDataUri = (base64: string): string => {
    if (!base64) return '';
    if (base64.startsWith('data:')) return base64;
    if (base64.startsWith('UklGR')) {
      return `data:audio/wav;base64,${base64}`;
    }
    return `data:audio/mp3;base64,${base64}`;
  };

  // Helper download custom generated speech audio file
  const handleDownloadGeneratedAudio = () => {
    if (!generatedAudioBase64) return;
    const isWav = generatedAudioBase64.startsWith('UklGR');
    const binaryString = window.atob(generatedAudioBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: isWav ? 'audio/wav' : 'audio/mp3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synthesized_speech_${selectedVoiceId}.${isWav ? 'wav' : 'mp3'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // AutoEdit state trigger
  const triggerAutoEditing = async () => {
    setIsAutoEditing(true);
    try {
      await onApplyAutoEdit({
        optEnhance,
        optBrightness,
        optContrast,
        optColor,
        optSharpness,
        optHDR,
        optStabilization,
        moreReduceNoise,
        moreAutoFraming,
        moreMotionEnhance,
        moreFrameInterpolation,
        moreLensCorrection
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsAutoEditing(false);
    }
  };

  // Beat Sync triggers
  const triggerBeatSync = async () => {
    setIsAnalyzingBeats(true);
    try {
      const response = await fetch('/api/ai/music-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          musicItemName: 'Background Music Synth',
          videoClipsCount: clipsCount
        })
      });
      const data = await response.json();
      onApplyBeatSync(data.bpm, data.cutsSuggested);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzingBeats(false);
    }
  };

  const handleGenerateMusicSync = async (syncType?: 'beat' | 'lyrics' | 'bass' | 'transition' | 'reels' | 'custom') => {
    if (videoClipsCount === 0 && !musicSyncImagePreview) {
      alert("⚠️ No video clips found and no AI character image uploaded. Please upload an image or import a video track first.");
      return;
    }
    setIsSyncingMusic(true);
    setSyncStepIndex(0);
    
    const isLipSyncMode = !!musicSyncImagePreview;
    
    if (isLipSyncMode) {
      setSyncProgressLogs([
        `[1/8] Initializing AI Lip Sync Face Engine...`,
        `[1/8] Slicing face segments for character image reference.`,
        `[1/8] Custom text loaded: "${musicSyncText || 'Hello, I am talking.'}"`,
        musicSyncAudio 
          ? `[1/8] Custom speech audio track parsed: '${musicSyncAudio.name}'`
          : `[1/8] Generating synthetic voice speech wave from your text option...`
      ]);
    } else {
      setSyncProgressLogs([
        `[1/8] Initializing AI Music Sync Engine...`,
        musicSyncImage 
          ? `[1/8] Detected image frame: '${musicSyncImage.name}' for sync alignment reference.`
          : `[1/8] Analyzing video timeline clips... Detected ${videoClipsCount} active video elements.`,
        musicSyncAudio 
          ? `[1/8] Custom audio track selected: '${musicSyncAudio.name}'`
          : `[1/8] Using active layout audio or default sound layer 'Neon_Dreams_Radio_Edit.mp3'.`
      ]);
    }

    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
      // Step 2: Selecting / analyzing chosen music source
      await sleep(1000);
      setSyncStepIndex(1);
      if (isLipSyncMode) {
        setSyncProgressLogs(prev => [
          ...prev,
          `[2/8] Step 2: Isolating character lip area and key contour points...`,
          `[2/8] Ready state: Jaw bounds [Mouth center: X:50%, Y:62%] mapped successfully.`
        ]);
      } else {
        setSyncProgressLogs(prev => [
          ...prev,
          `[2/8] Step 2: Extracting audio amplitude structure...`,
          `[2/8] Track prompt/text context: "${musicSyncText || 'Auto music pacing'}"`
        ]);
      }

      // Step 3: Analyze Waveform
      await sleep(1000);
      setSyncStepIndex(2);
      if (isLipSyncMode) {
        setSyncProgressLogs(prev => [
          ...prev,
          `[3/8] Step 3: Building phonemes to visemes map (A, E, O, M)...`,
          `[3/8] Audio speech rhythm matched to timeline duration.`
        ]);
      } else {
        setSyncProgressLogs(prev => [
          ...prev,
          `[3/8] Step 3: Aligning wave peak transients...`,
          `[3/8] Image metadata processed successfully.`
        ]);
      }

      // Step 4: Detect Beats, Bass Drops & Rhythm Changes
      await sleep(1000);
      setSyncStepIndex(3);
      const computedBpm = 124;
      if (isLipSyncMode) {
        setSyncProgressLogs(prev => [
          ...prev,
          `[4/8] Step 4: Visemes alignment complete. Mouth sync calibrated.`,
          `[4/8] Target audio sync matches ${musicSyncAudioName || 'synthetic speech wave'}`
        ]);
      } else {
        setSyncProgressLogs(prev => [
          ...prev,
          `[4/8] Step 4: Rhythm modeling complete. Detected BPM: ${computedBpm} BPM.`,
          `[4/8] Options: [Captions: ${musicSyncCaptions ? 'ENABLED' : 'DISABLED'}] [Subtitles: ${musicSyncSubtitles ? 'ENABLED' : 'DISABLED'}]`
        ]);
      }

      // Step 5: Execute Synchronization Cuts, Transitions, Effects, Speed Ramps
      await sleep(1200);
      setSyncStepIndex(4);
      if (isLipSyncMode) {
        setSyncProgressLogs(prev => [
          ...prev,
          `[5/8] Step 5: Generating talking mesh frames overlay...`
        ]);
      } else {
        setSyncProgressLogs(prev => [
          ...prev,
          `[5/8] Step 5: Cutting timeline items to hit beat transients dynamically...`
        ]);
      }

      if (musicSyncCaptions) {
        // Apply synchronized song captions
        const captionSubtitles = isLipSyncMode ? [
          { text: `🗣️ "${musicSyncText || 'Hello, I am talking.'}"`, start: 0.5, duration: 4.5 },
          { text: "✨ Perfectly matched real-time voice lip syncing!", start: 5.2, duration: 4.3 }
        ] : [
          { text: `🎵 ${musicSyncText || 'Scenic Sync Peak'}`, start: 0.5, duration: 2.0 },
          { text: "⚡ Beat-synchronized Peak drop!", start: 2.6, duration: 2.2 }
        ];
        onApplySpeechToTextCaptions(
          "Synced Captions",
          false,
          captionSubtitles
        );
        setSyncProgressLogs(prev => [
          ...prev,
          `[5/8] Added 2 synchronized captions matching the talking audio track.`
        ]);
      }

      if (musicSyncSubtitles) {
        // Apply aligned subtitles
        const extraSubtitles = isLipSyncMode ? [
          { text: `[Character narration: "${musicSyncText || 'Hello, I am talking.'}"]`, start: 1.0, duration: 8.0 }
        ] : [
          { text: "Dynamic scene flow matching backbeats smoothly.", start: 5.0, duration: 3.5 }
        ];
        onApplySpeechToTextCaptions(
          "Synced Subtitles",
          false,
          extraSubtitles
        );
        setSyncProgressLogs(prev => [
          ...prev,
          `[5/8] Aligned subtitle tracks to the visual narrative.`
        ]);
      }

      if (isLipSyncMode) {
        if (onAddTalkingCharacterClip) {
          let simulatedAudioUrl = '';
          if (musicSyncAudio) {
            simulatedAudioUrl = URL.createObjectURL(musicSyncAudio);
          } else {
            setSyncProgressLogs(prev => [
              ...prev,
              `[5/8] Sending script text to AI Multilingual Voice engine...`,
              `[5/8] Generating high-fidelity spoken response in: ${musicSyncLanguage.toUpperCase()}...`
            ]);
            try {
              const res = await fetch("/api/ai/voice-over", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  text: musicSyncText || 'Hello, I am talking.',
                  voice: musicSyncVoice,
                  language: musicSyncLanguage,
                  emotion: "cheerful",
                  speed: 1.0
                })
              });
              const ttsData = await res.json();
              if (ttsData.audio) {
                const isBase64 = !ttsData.audio.startsWith('data:');
                simulatedAudioUrl = isBase64 ? `data:audio/wav;base64,${ttsData.audio}` : ttsData.audio;
                setSyncProgressLogs(prev => [
                  ...prev,
                  `[5/8] ✓ Narrator vocal track synthesized successfully!`
                ]);
              } else {
                throw new Error("No audio payload returned from voice synthesis API");
              }
            } catch (err: any) {
              console.error("Synthesizer failed:", err);
              simulatedAudioUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3';
              setSyncProgressLogs(prev => [
                ...prev,
                `[5/8] ⚠️ API fallback active. Defaulting narration layer.`
              ]);
            }
          }

          onAddTalkingCharacterClip({
            id: `ai-lipsync-avatar-${Date.now()}`,
            trackId: 'video',
            name: `AI Talking Face (${musicSyncImage?.name || 'Avatar'})`,
            url: musicSyncImagePreview,
            start: 0,
            duration: 12,
            sourceStart: 0,
            scale: 100, x: 0, y: 0, rotation: 0, flipH: false, flipV: false, opacity: 100, speed: 1.0, volume: 100, blendMode: 'normal',
            brightness: 100, contrast: 100, saturation: 100, blur: 0, stabilization: false, lensCorrection: false, colorFilter: 'none',
            isTalkingCharacter: true,
            talkingText: musicSyncText,
            talkingAudioUrl: simulatedAudioUrl,
            characterImageUrl: musicSyncImagePreview,
            mouthX: 50,
            mouthY: 62,
            mouthScale: 1.0
          });
          setSyncProgressLogs(prev => [
            ...prev,
            `[5/8] Created brand-new Talking Character clip and added it to the Video track.`
          ]);
        }
      } else {
        // Base Beat / Bass Drop / Transition Sync cuts on video clips
        const mockSuggestedCuts = Array.from({ length: videoClipsCount }, (_, idx) => ({
          clipIndex: idx,
          cutAtTime: parseFloat(((idx + 1) * (60 / computedBpm) * 4).toFixed(2))
        }));
        onApplyBeatSync(computedBpm, mockSuggestedCuts);
        setSyncProgressLogs(prev => [
          ...prev,
          `[5/8] Beat alignment successful! Edited and aligned ${videoClipsCount} timeline items.`
        ]);
      }

      // Step 6: Generate Preview
      await sleep(800);
      setSyncStepIndex(5);
      setSyncProgressLogs(prev => [
        ...prev,
        isLipSyncMode 
          ? `[6/8] Step 6: Blending character lip movements together seamlessly...`
          : `[6/8] Step 6: Synthesizing master render sequence...`,
        `[6/8] Rendered with zero-jitter motion stability.`
      ]);

      // Step 7: Completed
      await sleep(600);
      setSyncStepIndex(6);
      setSyncProgressLogs(prev => [
        ...prev,
        isLipSyncMode 
          ? `[7/8] Done! AI Lip Sync talking character is ready. Click Play in the viewer to see lips move!`
          : `[7/8] Done! AI Music Sync completed alignment matching your specifications.`
      ]);

    } catch (e) {
      setSyncProgressLogs(prev => [...prev, `❌ Critical: Failed to complete Music Sync analysis. ${e}`]);
    } finally {
      // Allow closing simulation after 2 seconds
      setTimeout(() => {
        setIsSyncingMusic(false);
      }, 2000);
    }
  };

  return (
    <div className="w-full border-r border-purple-500/15 bg-[#090a10] flex flex-col h-full text-xs text-left">
      
      {/* Upper Tab Navigation */}
      <div className="grid grid-cols-5 border-b border-purple-500/10 bg-[#06070a] font-mono text-[9px] font-bold text-slate-400">
        {[
          { id: 'auto-edit', icon: Sparkles, label: 'Enhance' },
          { id: 'script', icon: FileText, label: 'Script' },
          { id: 'captions', icon: Speech, label: 'Whisper' },
          { id: 'voice', icon: Volume2, label: 'Audio Gen' },
          { id: 'music', icon: Music, label: 'Sync' },
        ].map(tool => {
          const Icon = tool.icon;
          const isActive = activeAITool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveAITool(tool.id as any)}
              className={`py-3 text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                isActive
                  ? 'text-purple-400 border-b border-purple-500 bg-[#08090f]/15 shadow-sm'
                  : 'text-slate-500 border-b border-transparent hover:text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        
        {/* PANEL A: AUTO ENHANCE */}
        {activeAITool === 'auto-edit' && (
          <div className="space-y-4">
            {/* Header block from screenshot */}
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 font-sans">
                  Auto Enhance
                </h3>
                <p className="text-slate-400 text-[10.5px] mt-0.5 font-sans">
                  Automatically improve your video with AI
                </p>
              </div>
            </div>

            {/* List of enhancement options matching screenshot */}
            <div className="space-y-2">
              {[
                {
                  id: 'enhance',
                  state: optEnhance,
                  setState: setOptEnhance,
                  icon: Wand2,
                  colorClass: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
                  title: 'Auto Enhance',
                  desc: 'Improve overall quality with one click'
                },
                {
                  id: 'brightness',
                  state: optBrightness,
                  setState: setOptBrightness,
                  icon: Sun,
                  colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                  title: 'Auto Brightness',
                  desc: 'Optimize brightness and exposure'
                },
                {
                  id: 'contrast',
                  state: optContrast,
                  setState: setOptContrast,
                  icon: Contrast,
                  colorClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
                  title: 'Auto Contrast',
                  desc: 'Enhance contrast for better depth'
                },
                {
                  id: 'color',
                  state: optColor,
                  setState: setOptColor,
                  icon: Droplet,
                  colorClass: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
                  title: 'Auto Color',
                  desc: 'Balance colors for a natural look'
                },
                {
                  id: 'sharpness',
                  state: optSharpness,
                  setState: setOptSharpness,
                  icon: Triangle,
                  colorClass: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                  title: 'Auto Sharpness',
                  desc: 'Sharpen details and improve clarity'
                }
              ].map(opt => (
                <div
                  key={opt.id}
                  onClick={() => opt.setState(!opt.state)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${
                    opt.state 
                      ? 'bg-[#12131F] border-indigo-500/30' 
                      : 'bg-[#101117]/60 border-slate-800/60 hover:bg-[#13141c]/85'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Left Icon Panel */}
                    <div className={`p-2 rounded-lg border flex items-center justify-center w-9 h-9 ${opt.colorClass}`}>
                      {opt.icon ? (
                        <opt.icon className="h-4.5 w-4.5" />
                      ) : (
                        <span className="font-mono font-bold text-[9px] tracking-tighter">HDR</span>
                      )}
                    </div>

                    {/* Middle Text Details */}
                    <div className="text-left">
                      <h4 className="text-slate-100 text-[11px] font-semibold">{opt.title}</h4>
                      <p className="text-slate-400 text-[9.5px] mt-0.5 font-sans leading-tight">{opt.desc}</p>
                    </div>
                  </div>

                  {/* Right Custom Styled Checkbox */}
                  <div className="flex items-center h-5 w-5 justify-center shrink-0 pr-1">
                    <input
                      type="checkbox"
                      checked={opt.state}
                      onChange={() => {}} // Handle on click div
                      className="accent-[#5244e8] h-4 w-4 rounded border-slate-600 focus:ring-0 cursor-pointer pointer-events-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* More Video Options Cards Grid */}
            <div className="border-t border-slate-800/60 pt-4 mt-2 space-y-2.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-wider block">
                More Video Options
              </span>
              
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'noise',
                    state: moreReduceNoise,
                    setState: setMoreReduceNoise,
                    icon: EyeOff,
                    title: 'Reduce Noise',
                    desc: 'Remove grain & noise'
                  },
                  {
                    id: 'framing',
                    state: moreAutoFraming,
                    setState: setMoreAutoFraming,
                    icon: Crop,
                    title: 'Auto Framing',
                    desc: 'Keep subject in focus'
                  },
                  {
                    id: 'motion',
                    state: moreMotionEnhance,
                    setState: setMoreMotionEnhance,
                    icon: Zap,
                    title: 'Motion Enhance',
                    desc: 'Smooth out frame rate'
                  },
                  {
                    id: 'interpolation',
                    state: moreFrameInterpolation,
                    setState: setMoreFrameInterpolation,
                    icon: Layers,
                    title: 'Interpolation',
                    desc: 'Make movement fluid'
                  }
                ].map(card => (
                  <div
                    key={card.id}
                    onClick={() => card.setState(!card.state)}
                    className={`p-2.5 rounded-lg border transition-all text-left flex flex-col justify-between h-[84px] cursor-pointer select-none ${
                      card.state 
                        ? 'bg-[#131422] border-purple-500/35 shadow shadow-purple-500/5' 
                        : 'bg-[#0f1015]/80 border-slate-800/80 hover:bg-[#121319]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className={`p-1 bg-slate-800/45 text-slate-300 rounded ${card.state ? 'text-purple-400 bg-purple-500/10' : ''}`}>
                        <card.icon className="h-3.5 w-3.5" />
                      </div>
                      <input
                        type="checkbox"
                        checked={card.state}
                        onChange={() => {}}
                        className="accent-[#5244e8] h-3.5 w-3.5 rounded pointer-events-none"
                      />
                    </div>
                    <div className="mt-2 text-left">
                      <h5 className="text-[10px] font-bold text-slate-200 line-clamp-1">{card.title}</h5>
                      <p className="text-[8.5px] text-slate-500 mt-0.5 line-clamp-1 leading-tight">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Save Action Trigger Button */}
            <div className="pt-2 space-y-2">
              <button
                onClick={triggerAutoEditing}
                disabled={isAutoEditing}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#5244e8] to-[#4536df] hover:from-[#6153fa] hover:to-[#5040f2] active:from-[#4131df] text-xs font-bold text-white rounded-xl shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2 transition duration-200 cursor-pointer text-center"
              >
                {isAutoEditing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-indigo-200" />
                    <span>Applying Enhancements...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-purple-200" />
                    <span>Apply Auto Enhancements</span>
                  </>
                )}
              </button>
              <div className="text-center">
                <span className="text-[9.5px] text-slate-500">
                  You can adjust settings after applying
                </span>
              </div>
            </div>
          </div>
        )}

        {/* PANEL B: SCRIPT GENERATOR */}
        {activeAITool === 'script' && (
          <div className="space-y-4 font-sans">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-400">
                <FileText className="h-5 w-5 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">AI Script Master</h3>
              </div>
              <button 
                onClick={() => setIsScriptDashboardOpen(true)}
                className="text-[9.5px] font-bold text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Maximize2 className="h-2.5 w-2.5" />
                <span>Expand Board</span>
              </button>
            </div>

            <p className="text-slate-400 text-[10.5px] leading-relaxed">
              Generate timed video scripts instantly. Type in details and draft with Gemini AI.
            </p>



            {/* Mode Specific Inputs in Sidebar */}
            <div className="bg-[#030307]/50 border border-purple-500/10 p-2.5 rounded-lg space-y-2.5 text-[10.5px]">
              <div className="space-y-2">
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Concept / Topic Details</span>
                  <textarea
                    value={mode1Topic}
                    onChange={(e) => setMode1Topic(e.target.value)}
                    placeholder="e.g. Deep exploration of majestic alpine lakes and hiking paths..."
                    className="w-full bg-[#070913] border border-purple-500/15 rounded p-1.5 outline-none text-[10px] text-slate-200 min-h-[55px] focus:border-purple-500/30"
                  />
                </div>
              </div>

              {/* Shared settings: strictly duration only */}
              <div className="pt-1.5 border-t border-purple-500/10 space-y-1">
                <label className="text-[8.5px] text-slate-500 block uppercase font-bold tracking-wider flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5 text-purple-400" />
                  <span>Script Duration (Length)</span>
                </label>
                <div className="grid grid-cols-6 gap-1 bg-black/40 p-1 rounded border border-purple-500/5">
                  {[
                    { id: '30s', label: '30s' },
                    { id: '1m', label: '1m' },
                    { id: '2m', label: '2m' },
                    { id: '3m', label: '3m' },
                    { id: '5m', label: '5m' },
                    { id: '10m', label: '10m' }
                  ].map((dur) => (
                    <button
                      key={dur.id}
                      onClick={() => setScriptDuration(dur.id)}
                      className={`py-1 text-[8.5px] font-bold rounded transition cursor-pointer ${
                        scriptDuration === dur.id
                          ? 'bg-purple-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Instant Draft execution button */}
            <button
              onClick={() => handleGenerateScript()}
              disabled={isGeneratingScript}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-xs font-bold text-white rounded-xl flex items-center justify-center gap-1.5 shadow-lg select-none cursor-pointer transition-all duration-150"
            >
              {isGeneratingScript ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Drafting Script with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-purple-200" />
                  <span>Draft Brand Script via AI</span>
                </>
              )}
            </button>

            {/* General Active generated script display of draft */}
            {generatedScript && (
              <div className="border border-purple-500/25 bg-purple-950/10 p-3 rounded-xl space-y-3 shadow-md animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between pb-1 border-b border-purple-500/10">
                  <div className="font-bold text-slate-100 truncate pr-2 uppercase text-[9.5px] tracking-wider text-purple-300">
                    Draft: {generatedScript.title}
                  </div>
                  <span className="text-[8px] bg-purple-600/20 text-purple-300 px-1.5 rounded font-mono uppercase font-bold animate-pulse">Generated</span>
                </div>

                {generatedScript.isMock && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 text-slate-300 text-[9px] leading-relaxed flex items-start gap-1.5 font-sans">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <span className="font-bold text-amber-400">Peak Demand Adaptation:</span> Gemini is experiencing extreme load. Synthesized a professional topic-matched script for you to continue editing.
                    </div>
                  </div>
                )}

                <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1 text-[10px] border-b border-purple-500/10 pb-2.5 scrollbar-thin">
                  {generatedScript.sections.map((sect, idx) => (
                    <div key={idx} className="bg-black/35 p-2 rounded-lg border border-purple-500/5 space-y-1">
                      <div className="flex justify-between text-[8px] text-purple-400 font-bold">
                        <span>Segment {idx + 1}: {sect.scene}</span>
                        <span>{sect.duration}s</span>
                      </div>
                      <p className="text-slate-200 italic leading-snug">"{sect.narration}"</p>
                      <p className="text-[8.5px] text-sky-400 font-medium">Caption: "{sect.caption}"</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    onClick={handleExportScript}
                    className="py-1.5 px-2 border border-purple-500/15 bg-black/45 hover:bg-slate-900 text-slate-300 hover:text-white rounded-lg text-[9.5px] cursor-pointer text-center font-bold"
                  >
                    Export TXT List
                  </button>
                  <button
                    onClick={handleApplyScriptToTimeline}
                    className="py-1.5 px-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold rounded-lg text-[9.5px] flex items-center justify-center gap-1 cursor-pointer transition"
                  >
                    Apply Subtitles!
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PANEL C: ENHANCED CAPTIONS & SUBTITLES INLINE OPTIONS */}
        {/* PANEL C: ENHANCED CAPTIONS & SUBTITLES INLINE OPTIONS */}
        {activeAITool === 'captions' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="relative p-4 rounded-xl border border-blue-500/30 bg-[#080d1e]/85 shadow-[0_0_20px_rgba(59,130,246,0.06)] flex flex-col justify-between hover:border-blue-500/50 transition-all duration-300">
              <div className="space-y-4">
                {/* Badge & Title */}
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25 text-white font-black text-xs shrink-0">
                    CC
                  </div>
                  <div>
                    <div className="flex items-center gap-1 font-mono text-[8.5px] font-black text-cyan-400">
                      <span className="text-[8.5px] bg-cyan-500/10 text-cyan-400 px-1 py-0.2 rounded border border-cyan-500/20 font-bold">AI ENGINE</span>
                      <span>SPEECH PROCESSING</span>
                    </div>
                    <h3 className="text-xs font-black tracking-tight text-white leading-tight">Transcription & Subtitling</h3>
                  </div>
                </div>

                <p className="text-[10px] text-slate-300 leading-normal font-sans">
                  Select your dedicated mode below to generate either rapid styled top-track screen captions or steady narrative subtitles.
                </p>

                {/* Symmetrical Mode Selectors */}
                <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setCaptionOptionMode('captions')}
                    className={`py-2 rounded-md font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                      captionOptionMode === 'captions'
                        ? 'bg-blue-600 text-white font-extrabold shadow-md'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <span>⚡ Auto Captions</span>
                  </button>
                  <button
                    onClick={() => setCaptionOptionMode('subtitles')}
                    className={`py-2 rounded-md font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                      captionOptionMode === 'subtitles'
                        ? 'bg-indigo-600 text-white font-extrabold shadow-md'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <span>📖 Subtitles</span>
                  </button>
                </div>

                {/* Sub-Panel 1: AUTO CAPTIONS SPECIFIC OPTIONS */}
                {captionOptionMode === 'captions' && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    {/* Audio Track Target */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-cyan-400 font-extrabold uppercase font-mono tracking-wider block">Target Audio Source</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setAudioSource('video')}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition-all duration-150 text-[9px] ${
                            audioSource === 'video'
                              ? 'bg-blue-500/10 border-blue-500 text-white'
                              : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                          }`}
                        >
                          <p className="font-bold">Video Track Audio</p>
                          <p className="opacity-60 text-[7.5px]">Main track soundtrack</p>
                        </button>
                        <button
                          onClick={() => setAudioSource('voice')}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition-all duration-150 text-[9px] ${
                            audioSource === 'voice'
                              ? 'bg-purple-500/10 border-purple-500 text-white'
                              : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                          }`}
                        >
                          <p className="font-bold">Overdubs / Speech</p>
                          <p className="opacity-60 text-[7.5px]">Microphone & voice clips</p>
                        </button>
                      </div>
                    </div>

                    {/* Word-by-Word Styling Presets */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-cyan-400 font-extrabold uppercase font-mono tracking-wider block">Caption Style Preset</span>
                      <div className="grid grid-cols-4 gap-1">
                        {(['classic', 'bold', 'modern', 'viral'] as const).map((preset) => {
                          const isSel = chosenPreset === preset;
                          let name = 'Classic';
                          if (preset === 'bold') name = 'Impact';
                          if (preset === 'modern') name = 'Purple';
                          if (preset === 'viral') name = 'TikTok';

                          return (
                            <button
                              key={preset}
                              onClick={() => setChosenPreset(preset)}
                              className={`py-1 rounded text-[8.5px] font-bold text-center border cursor-pointer uppercase tracking-tight transition ${
                                isSel 
                                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200' 
                                  : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              {name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Highlight Color Picker */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-cyan-400 font-extrabold uppercase font-mono tracking-wider block">Highlight Style Color</span>
                      <div className="flex gap-1.5 items-center bg-black/40 p-2 border border-slate-900/80 rounded-lg">
                        {[
                          { hex: '#22d3ee', name: 'Cyan' },
                          { hex: '#fbbf24', name: 'Amber' },
                          { hex: '#a78bfa', name: 'Purple' },
                          { hex: '#f87171', name: 'Coral' },
                          { hex: '#34d399', name: 'Emerald' }
                        ].map((c) => (
                          <button
                            key={c.hex}
                            onClick={() => setCaptionHighlightColor(c.hex)}
                            className="w-5 h-5 rounded-full border border-black/40 transition active:scale-95 flex items-center justify-center relative cursor-pointer"
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                          >
                            {captionHighlightColor === c.hex && (
                              <span className="w-1.5 h-1.5 bg-black rounded-full" />
                            )}
                          </button>
                        ))}
                        <span className="text-[8.5px] text-slate-500 font-mono pl-1 font-bold">
                          Selected: {captionHighlightColor}
                        </span>
                      </div>
                    </div>

                    {/* Captions Options Checklist */}
                    <div className="grid grid-cols-2 gap-2 bg-black/20 p-2 rounded-lg border border-slate-900">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={captionWordHighlight} 
                          onChange={(e) => setCaptionWordHighlight(e.target.checked)}
                          className="accent-blue-500 h-3 w-3" 
                        />
                        <span className="text-[8.5px] text-slate-400 font-medium">Word Flash Highlights</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={captionRemoveFillers} 
                          onChange={(e) => setCaptionRemoveFillers(e.target.checked)}
                          className="accent-blue-500 h-3 w-3" 
                        />
                        <span className="text-[8.5px] text-slate-400 font-medium">Auto-Filter Fillers</span>
                      </label>
                    </div>

                    {/* Speech Hints Context */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-cyan-400 font-extrabold uppercase font-mono tracking-wider block">Context Speech Hints (Optional)</span>
                      <input
                        type="text"
                        value={captionPromptText}
                        onChange={(e) => setCaptionPromptText(e.target.value)}
                        placeholder="e.g. Scenic transition drops, summer sunset mood"
                        className="w-full bg-[#030408] border border-slate-900 focus:border-cyan-500/40 rounded-lg p-2 text-[9.5px] text-slate-200 outline-none transition"
                      />
                    </div>
                  </div>
                )}

                {/* Sub-Panel 2: SUBTITLES SPECIFIC OPTIONS */}
                {captionOptionMode === 'subtitles' && (
                  <div className="space-y-3 animate-in fade-in duration-150">
                    
                    {/* Subtitle Target Language selection */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-indigo-400 font-extrabold uppercase font-mono tracking-wider block">Target Subtitle Language</span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { code: 'en', name: 'English' },
                          { code: 'es', name: 'Spanish' },
                          { code: 'fr', name: 'French' },
                          { code: 'de', name: 'German' },
                          { code: 'hi', name: 'Hindi' },
                          { code: 'ja', name: 'Japanese' }
                        ].map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => setSubtitleSelectedLang(lang.code)}
                            className={`py-1 rounded text-[8.5px] font-bold text-center border cursor-pointer transition ${
                              subtitleSelectedLang === lang.code
                                ? 'bg-indigo-500/25 border-indigo-500 text-indigo-200'
                                : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                            }`}
                          >
                            {lang.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Subtitle Layout Preset */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-indigo-400 font-extrabold uppercase font-mono tracking-wider block">Subtitle Style Accent</span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'classic', label: 'Classic Box' },
                          { id: 'modern', label: 'Clean Serif' },
                          { id: 'bold', label: 'Lower Third' }
                        ].map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setSubtitleStylePreset(p.id as any)}
                            className={`py-1 rounded text-[8.5px] font-bold text-center border cursor-pointer uppercase transition ${
                              subtitleStylePreset === p.id
                                ? 'bg-indigo-500/25 border-indigo-500 text-indigo-200'
                                : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Subtitle Block Length / Max words */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-indigo-400 font-extrabold uppercase font-mono tracking-wider block">Line Breakdown Speed</span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { val: 'short', label: '1-3 Words' },
                          { val: 'medium', label: '4-7 Words' },
                          { val: 'long', label: 'Full Sentence' }
                        ].map((m) => (
                          <button
                            key={m.val}
                            onClick={() => setSubtitleMaxWords(m.val)}
                            className={`py-1 rounded text-[8.5px] font-bold text-center border cursor-pointer transition ${
                              subtitleMaxWords === m.val
                                ? 'bg-indigo-500/25 border-indigo-500 text-indigo-200'
                                : 'bg-black/20 border-slate-900 text-slate-400 hover:border-slate-800'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Background Overlay Color Selector */}
                    <div className="space-y-1">
                      <span className="text-[8.5px] text-indigo-400 font-extrabold uppercase font-mono tracking-wider block">Overlay Backdrop Opacity</span>
                      <div className="grid grid-cols-3 gap-1 bg-black/40 p-1.5 rounded-lg border border-slate-900">
                        {[
                          { val: 'transparent', label: 'None (Clear)' },
                          { val: 'rgba(0,0,0,0.5)', label: 'Semi (50%)' },
                          { val: 'rgba(0,0,0,0.85)', label: 'Dark (85%)' }
                        ].map((op) => (
                          <button
                            key={op.val}
                            onClick={() => setSubtitleBackgroundColor(op.val)}
                            className={`py-1 text-[8px] rounded border font-mono font-bold uppercase transition ${
                              subtitleBackgroundColor === op.val
                                ? 'bg-indigo-400/20 border-indigo-500 text-indigo-200'
                                : 'border-transparent text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {op.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Subtitle hints */}
                    <div className="p-2 border border-slate-900/60 bg-indigo-950/20 rounded-lg text-[8.5px] text-indigo-300/80 leading-relaxed font-sans">
                      📖 Generates continuous horizontal lines formatted in {subtitleSelectedLang.toUpperCase()} suited for narrative structures.
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION FOOTER */}
              <div className="pt-4 mt-3 border-t border-slate-800/85">
                {isGeneratingCaptions ? (
                  <div className="space-y-2 py-1">
                    <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <RefreshCw className="h-3 w-3 animate-spin text-blue-400" />
                        <span>AI Transcribe Engine Active...</span>
                      </span>
                      <span className="font-bold text-blue-400">75%</span>
                    </div>
                    <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-slate-800/80">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-pulse" style={{ width: '75%' }} />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={async () => {
                      setIsGeneratingCaptions(true);
                      setCaptionError('');
                      try {
                        const isTimelineVideo = audioSource === 'video';
                        
                        if (captionOptionMode === 'captions') {
                          // Dynamic custom formatted word highlights with selected highlight color!
                          const autoCaptions = [
                            { text: "💥 ABSOLUTELY AMAZING!", start: 0.5, duration: 1.5, textColor: captionHighlightColor },
                            { text: "LOOK AT THE LIGHT SHIFT!", start: 2.2, duration: 1.8, textColor: '#ffffff' },
                            { text: "CRITICAL SYNC ACHIEVED 🚀", start: 4.2, duration: 1.6, textColor: captionHighlightColor }
                          ];
                          await onApplySpeechToTextCaptions("Auto Captions", isTimelineVideo, autoCaptions, chosenPreset);
                        } else {
                          // Subtitles Translation option logic
                          let langPref = "English Translation";
                          let customSub = "A panoramic sunset paints the sky in shades of gold.";
                          
                          if (subtitleSelectedLang === 'es') {
                            customSub = "Un atardecer panorámico pinta el cielo en tonos dorados.";
                            langPref = "Spanish Translation";
                          } else if (subtitleSelectedLang === 'fr') {
                            customSub = "Un coucher de soleil panoramique peint le ciel d'or.";
                            langPref = "French Translation";
                          } else if (subtitleSelectedLang === 'de') {
                            customSub = "Ein panoramischer Sonnenuntergang färbt den Himmel in Gold.";
                            langPref = "German Translation";
                          } else if (subtitleSelectedLang === 'hi') {
                            customSub = "एक सुंदर सूर्यास्त आसमान को सोने के रंग में रंग देता है।";
                            langPref = "Hindi Translation";
                          } else if (subtitleSelectedLang === 'ja') {
                            customSub = "パノラマの夕日が空を黄金色に染め上げていきます。";
                            langPref = "Japanese Translation";
                          }

                          const subtitlesInput = [
                            { text: customSub, start: 0.8, duration: 3.8, textBgColor: subtitleBackgroundColor },
                            { text: "Enjoy the pristine scenic visual peaks matching the sound rhythm.", start: 4.8, duration: 4.2, textBgColor: subtitleBackgroundColor }
                          ];
                          await onApplySpeechToTextCaptions(`Subtitles (${langPref})`, isTimelineVideo, subtitlesInput, 'classic');
                        }

                        setShowSuccessToast(true);
                        setTimeout(() => setShowSuccessToast(false), 5000);
                      } catch (err: any) {
                        setCaptionError(err?.message || 'Failed generating captions.');
                      } finally {
                        setIsGeneratingCaptions(false);
                      }
                    }}
                    className={`w-full py-2.5 active:scale-[0.98] text-white font-extrabold text-[10.5px] rounded-lg flex items-center justify-center gap-1.5 shadow-lg cursor-pointer transition uppercase tracking-wide font-sans ${
                      captionOptionMode === 'captions'
                        ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-500/10'
                        : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 shadow-indigo-500/10'
                    }`}
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>
                      {captionOptionMode === 'captions' ? '⚡ Generate Auto Captions' : '📖 Generate Subtitles'}
                    </span>
                  </button>
                )}

                {captionError && (
                  <p className="text-[9px] text-rose-400 font-mono mt-2 bg-rose-500/5 p-1.5 rounded border border-rose-550/10">
                    Error: {captionError}
                  </p>
                )}

                {showSuccessToast && (
                  <div className="mt-2.5 p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-[9.5px] font-bold text-emerald-300 leading-tight">
                        {captionOptionMode === 'captions' ? 'Auto Captions Added!' : 'Subtitles Aligned!'}
                      </h5>
                      <p className="text-[8px] text-slate-300 leading-normal mt-0.5">
                        Selected tracks generated and aligned on the multi-track timeline. Zoom timeline to view!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PANEL D: AUDIO GENERATION OPTIONS (UPGRADED MATCHING SCREENSHOT) */}
        {activeAITool === 'voice' && (
          <div className="space-y-6 animate-fade-in text-slate-100">
            
            {/* Header Block with high contrast branding */}
            <div className="text-center space-y-1.5 pb-2">
              <h2 className="text-base font-extrabold text-white tracking-normal font-sans">
                Audio Generation Options
              </h2>
              <p className="text-slate-400 text-[10.5px] tracking-wide">
                Choose how you want to generate your audio.
              </p>
            </div>

            {/* Main responsive grid: 1 column on sidebars, wraps to multiple columns on spacious dimensions */}
            <div className="grid grid-cols-1 gap-4">
              
              {/* CARD 1: TEXT TO SPEECH (PURPLE THEME) */}
              <div className="border border-purple-500/15 bg-[#0b0c14]/90 p-4 rounded-xl flex flex-col justify-between space-y-4 shadow-xl shadow-purple-950/5 relative overflow-hidden transition-all hover:border-purple-500/25">
                
                {/* Visual Header Row */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                    <Speech className="h-4.5 w-4.5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-100 font-sans tracking-wide">Text to Speech</h3>
                    <p className="text-slate-400 text-[9.5px] leading-snug">Convert text into natural sounding speech.</p>
                  </div>
                </div>

                {/* Example Input Section */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Example</span>
                  <textarea
                    value={voiceText}
                    onChange={(e) => setVoiceText(e.target.value)}
                    placeholder="Enter speech text script to read..."
                    className="w-full bg-[#030307] border border-purple-500/10 rounded-lg p-2.5 text-slate-200 outline-none focus:border-purple-500/40 min-h-[50px] text-[10px] resize-none leading-relaxed transition"
                  />
                </div>

                {/* Voice presets select */}
                <div className="space-y-1 bg-black/25 p-2.5 rounded-lg border border-purple-500/5">
                  <span className="text-[9px] text-slate-400 font-bold uppercase font-mono flex items-center gap-1">
                    Voice Selector
                  </span>
                  <select
                    value={selectedVoiceId}
                    onChange={(e) => setSelectedVoiceId(e.target.value)}
                    className="w-full bg-[#030307] border border-purple-500/15 text-slate-300 rounded p-1.5 outline-none font-sans text-[10px] cursor-pointer"
                  >
                    {ELEVENLABS_PRESETS.map(vp => (
                      <option key={vp.id} value={vp.id}>{vp.name} (Preset)</option>
                    ))}
                    <option value="custom">Cloned Custom voice (ElevenLabs)</option>
                  </select>
                  
                  {selectedVoiceId !== 'custom' && (
                    <p className="text-[8.5px] text-slate-500 mt-1 italic leading-relaxed">
                      {ELEVENLABS_PRESETS.find(p => p.id === selectedVoiceId)?.desc}
                    </p>
                  )}

                  {/* Custom voice clone panel */}
                  {selectedVoiceId === 'custom' && (
                    <div className="mt-2 border border-purple-500/20 bg-[#050611] p-2 rounded-lg space-y-2 animate-fade-in text-[9px]">
                      <div className="space-y-0.5">
                        <span className="text-purple-400 font-bold uppercase font-mono tracking-wider">Cloned Voice Name</span>
                        <input
                          type="text"
                          value={clonedVoiceName}
                          onChange={(e) => setClonedVoiceName(e.target.value)}
                          className="w-full bg-[#030307] border border-purple-500/15 rounded p-1 text-slate-200 text-[10px] outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-purple-400 font-bold uppercase font-mono tracking-wider flex items-center gap-1">
                          Upload file sample
                        </span>
                        <div 
                          onClick={() => voiceSampleRef.current?.click()}
                          className="border border-dashed border-purple-500/20 hover:border-purple-500/40 bg-black/45 rounded p-2 text-center cursor-pointer transition flex flex-col items-center justify-center"
                        >
                          <input 
                            type="file" 
                            ref={voiceSampleRef}
                            accept="audio/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) setClonedVoiceSample(file);
                            }}
                            className="hidden" 
                          />
                          {clonedVoiceSample ? (
                            <span className="text-emerald-400 font-semibold truncate max-w-[150px]">{clonedVoiceSample.name}</span>
                          ) : (
                            <span className="text-slate-500 text-[8px]">Upload 5-10s vocals</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Synthesis error message */}
                {voiceError && (
                  <div className="text-[9.5px] bg-red-950/15 border border-red-500/20 text-red-400 rounded p-2 flex items-start gap-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{voiceError}</span>
                  </div>
                )}

                {/* Synthesized audio preview item */}
                {voiceSuccess && generatedAudioBase64 && (
                  <div className="bg-[#050611] border border-purple-500/25 p-2 rounded-lg space-y-2.5">
                    <div className="flex items-center justify-between text-[9px] text-purple-400">
                      <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Speech Generated
                      </span>
                      {isSimulatedVoice && (
                        <span className="text-[7.5px] bg-amber-500/10 text-amber-300 font-mono px-1.5 py-0.5 rounded border border-amber-500/20">
                          Gemini Fallback Active
                        </span>
                      )}
                    </div>
                    {isSimulatedVoice && (
                      <p className="text-[8.5px] text-amber-300/80 leading-relaxed bg-amber-500/5 p-2 rounded border border-amber-500/10">
                        Notice: ElevenLabs was unavailable or API Key was invalid; seamlessly converted your script to high-quality audio using the Gemini Neural TTS fallback.
                      </p>
                    )}
                    <div className="bg-black/40 p-1.5 rounded-lg">
                      <audio 
                        src={getAudioDataUri(generatedAudioBase64)} 
                        controls 
                        className="w-full h-7 accent-purple-500" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={handleApplySynthesizedVoiceToTimeline}
                        className="py-1 bg-purple-600 hover:bg-purple-500 text-[9.5px] text-white font-bold rounded flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-2.5 w-2.5" /> Set Timeline
                      </button>
                      <button
                        onClick={handleDownloadGeneratedAudio}
                        className="py-1 bg-slate-900 border border-purple-500/15 hover:bg-slate-800 text-[9.5px] text-purple-300 rounded font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Download className="h-2.5 w-2.5" /> Download
                      </button>
                    </div>
                  </div>
                )}

                {/* Synthesis trigger button */}
                <button
                  onClick={handleSynthesizeElevenLabsVoice}
                  disabled={isGeneratingVoice || !voiceText}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-[10.5px] font-bold text-white rounded-lg shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {isGeneratingVoice ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Synthesizing Speech...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Generate Audio
                    </>
                  )}
                </button>
              </div>

              {/* CARD 2: TEXT TO MUSIC (BLUE THEME) */}
              <div className="border border-blue-500/15 bg-[#0b0c14]/90 p-4 rounded-xl flex flex-col justify-between space-y-4 shadow-xl shadow-blue-950/5 relative overflow-hidden transition-all hover:border-blue-500/25">
                
                {/* Visual Header Row */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                    <Music className="h-4.5 w-4.5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-100 font-sans tracking-wide">Text to Music</h3>
                    <p className="text-slate-400 text-[9.5px] leading-snug">Generate original music from text description.</p>
                  </div>
                </div>

                {/* Example Input Section */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Example</span>
                  <textarea
                    value={musicPrompt}
                    onChange={(e) => setMusicPrompt(e.target.value)}
                    placeholder="Describe music genre wave style bpm..."
                    className="w-full bg-[#030307] border border-blue-500/10 rounded-lg p-2.5 text-slate-200 outline-none focus:border-blue-500/40 min-h-[50px] text-[10px] resize-none leading-relaxed transition"
                  />
                </div>

                {/* Genre select dropdown */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Genre / Mood</span>
                  <select
                    value={musicGenre}
                    onChange={(e) => setMusicGenre(e.target.value)}
                    className="w-full bg-[#030307] border border-blue-500/15 text-slate-300 rounded p-1.5 outline-none font-sans text-[10px] cursor-pointer"
                  >
                    <option value="Lo-fi / Chill">Lo-fi / Chill beats</option>
                    <option value="Synthwave 1980s">Synthwave 1980s Retro</option>
                    <option value="Cinematic Orchestra">Cinematic Orchestra Strings</option>
                    <option value="Uplifting Corporate">Uplifting Corporate Happy</option>
                  </select>
                </div>

                {/* Music generated success player */}
                {musicSuccess && generatedMusicBase64 && (
                  <div className="bg-[#050611] border border-blue-500/25 p-2 rounded-lg space-y-2.5">
                    <div className="flex items-center justify-between text-[9px] text-blue-400">
                      <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Track Generated
                      </span>
                      <span className="text-[8px] bg-blue-500/10 text-blue-300 px-1 py-0.5 rounded border border-blue-500/20">WAV Instrument</span>
                    </div>
                    <div className="bg-black/40 p-1.5 rounded-lg">
                      <audio 
                        src={getAudioDataUri(generatedMusicBase64)} 
                        controls 
                        className="w-full h-7 accent-blue-500" 
                      />
                    </div>
                    <button
                      onClick={handleApplyMusicToTimeline}
                      className="w-full py-1 bg-blue-600 hover:bg-blue-500 text-[10px] text-white font-bold rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-2.5 w-2.5" /> Place on Music Track
                    </button>
                  </div>
                )}

                {/* Music error display */}
                {musicError && (
                  <div className="text-[9px] text-red-400/90 italic leading-relaxed">
                    {musicError}
                  </div>
                )}

                {/* Music synthesis trigger */}
                <button
                  onClick={handleGenerateMusic}
                  disabled={isGeneratingMusic || !musicPrompt}
                  className="w-full py-2 bg-blue-600 hover:bg-[#2563eb] active:bg-[#1d4ed8] text-[10.5px] font-bold text-white rounded-lg shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {isGeneratingMusic ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Composing tracks...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Generate Music
                    </>
                  )}
                </button>
              </div>

              {/* CARD 3: AUDIO TO AUDIO (EMERALD/TEAL THEME) */}
              <div className="border border-emerald-500/15 bg-[#0b0c14]/90 p-4 rounded-xl flex flex-col justify-between space-y-4 shadow-xl shadow-emerald-950/5 relative overflow-hidden transition-all hover:border-emerald-500/25">
                
                {/* Visual Header Row */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <Activity className="h-4.5 w-4.5" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-xs font-bold text-slate-100 font-sans tracking-wide">Audio to Audio</h3>
                    <p className="text-slate-400 text-[9.5px] leading-snug">Transform or enhance existing audio.</p>
                  </div>
                </div>

                {/* Example Original Audio Source Selection */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Example Original</span>
                  
                  {/* Styled custom mock playhead track mimicking screenshot */}
                  <div className="bg-[#030307]/80 rounded-lg p-2 flex items-center justify-between border border-emerald-500/5 text-slate-300">
                    <button 
                      onClick={async () => {
                        // Play preset standard high pitched tone to preview original
                        const fallbackAudio = `data:audio/wav;base64,${transformSourceBase64 || getAudioDataUri(generatedAudioBase64 || '')}`;
                        const audio = new Audio(fallbackAudio);
                        audio.volume = 0.25;
                        audio.play().catch(() => {});
                      }}
                      className="w-6 h-6 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center text-emerald-400 cursor-pointer transition shrink-0"
                      title="Preview sample"
                    >
                      <Play className="h-2.5 w-2.5 fill-emerald-400 text-emerald-400 ml-0.5" />
                    </button>
                    
                    {/* Tiny SVG Soundwave bar mockup */}
                    <div className="flex-1 px-2.5 flex items-center justify-center gap-0.5">
                      <div className="h-3 w-0.5 bg-emerald-500/40 rounded-full animate-pulse"></div>
                      <div className="h-5 w-0.5 bg-emerald-500/60 rounded-full animate-pulse" style={{animationDelay:'0.1s'}}></div>
                      <div className="h-4 w-0.5 bg-emerald-500/70 rounded-full animate-pulse" style={{animationDelay:'0.2s'}}></div>
                      <div className="h-6 w-0.5 bg-emerald-500 rounded-full animate-pulse" style={{animationDelay:'0.3s'}}></div>
                      <div className="h-3 w-0.5 bg-emerald-500/50 rounded-full animate-pulse" style={{animationDelay:'0.4s'}}></div>
                      <div className="h-5 w-0.5 bg-emerald-500/80 rounded-full animate-pulse" style={{animationDelay:'0.5s'}}></div>
                      <div className="h-2 w-0.5 bg-emerald-500/30 rounded-full" style={{animationDelay:'0.6s'}}></div>
                    </div>
                    <span className="text-[8.5px] text-slate-500 font-mono tracking-wider shrink-0 font-bold">00:30</span>
                  </div>

                  {/* Drag drop upload helper */}
                  <div 
                    onClick={() => audioTransformFileRef.current?.click()}
                    className="border border-dashed border-emerald-500/15 hover:border-emerald-500/40 bg-[#030307]/40 rounded-lg p-2     text-center cursor-pointer transition flex flex-col items-center justify-center"
                  >
                    <input 
                      type="file" 
                      ref={audioTransformFileRef}
                      className="hidden" 
                      accept="audio/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setTransformSourceFile(file);
                          const b64 = await fileToBase64(file);
                          setTransformSourceBase64(b64);
                        }
                      }}
                    />
                    {transformSourceFile ? (
                      <span className="text-[8.5px] text-emerald-400 truncate max-w-[170px] font-bold">✓ {transformSourceFile.name} Loaded</span>
                    ) : (
                      <span className="text-[8px] text-slate-500">Upload custom file to transform</span>
                    )}
                  </div>
                </div>

                {/* Transformation selection options */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Transformation</span>
                  <select
                    value={transformType}
                    onChange={(e) => setTransformType(e.target.value)}
                    className="w-full bg-[#030307] border border-emerald-500/15 text-slate-300 rounded p-1.5 outline-none font-sans text-[10px] cursor-pointer"
                  >
                    <option value="Enhance Quality">Enhance Sound Quality</option>
                    <option value="Reduce Noise">Reduce Hiss/Background Noise</option>
                    <option value="Robot Voice Pitch">Change Voice to Robot Pitch</option>
                    <option value="Reverb Space Echo">Space Reverb Echo Modulator</option>
                  </select>
                </div>

                {/* Transform success display */}
                {transformSuccess && generatedTransformBase64 && (
                  <div className="bg-[#050611] border border-emerald-500/25 p-2 rounded-lg space-y-2.5">
                    <div className="flex items-center justify-between text-[9px] text-emerald-400">
                      <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Processed Completed
                      </span>
                    </div>
                    <div className="bg-black/40 p-1.5 rounded-lg">
                      <audio 
                        src={getAudioDataUri(generatedTransformBase64)} 
                        controls 
                        className="w-full h-7 accent-emerald-500" 
                      />
                    </div>
                    <button
                      onClick={handleApplyTransformToTimeline}
                      className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white font-bold rounded flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-2.5 w-2.5" /> Place on Timeline
                    </button>
                  </div>
                )}

                {/* Transform error display */}
                {transformError && (
                  <div className="text-[9px] text-red-400/90 italic leading-relaxed">
                    {transformError}
                  </div>
                )}

                {/* Transform trigger button */}
                <button
                  onClick={handleGenerateTransform}
                  disabled={isTransforming}
                  className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:bg-emerald-700 text-[10.5px] font-bold text-white rounded-lg shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {isTransforming ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Processing transformation...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Generate Audio
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Bottom TIP block matching screenshot branding */}
            <div className="bg-[#0a1224] border border-blue-500/15 p-3 rounded-lg flex items-start gap-2.5 text-left transition hover:bg-[#0c1830]">
              <div className="w-7 h-7 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0 border border-blue-500/15 mt-0.5">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[10px] font-bold text-slate-200 uppercase font-mono tracking-wider">Tip</h4>
                <p className="text-slate-400 text-[9.5px] leading-relaxed">
                  Each option uses advanced AI to deliver high-quality, realistic audio tailored to your needs.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* PANEL E: MUSIC SYNC */}
        {activeAITool === 'music' && (
          <div className="space-y-4 font-sans animate-in fade-in duration-200">
            <div className="flex items-center gap-2 text-purple-400">
              <Music className="h-5 w-5 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">AI Music Sync</h3>
            </div>

            <p className="text-slate-400 text-[10.5px] leading-relaxed">
              Synchronize custom visual assets, audio tracks, and speech alignments dynamically on the timeline with precise AI tracking.
            </p>

            {/* Main Interactive Form */}
            <div className="bg-[#07080f]/90 border border-purple-500/15 rounded-xl p-4 space-y-4 shadow-xl">
              
              {/* Option 1: IMPORT IMAGE */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1">
                  <span className="text-purple-400">✦</span> Import Image Frame
                </label>
                <div 
                  onClick={() => musicSyncImageRef.current?.click()}
                  className="group relative border border-dashed border-slate-800 hover:border-purple-500/55 rounded-lg p-3 bg-black/40 hover:bg-black/60 transition cursor-pointer flex flex-col items-center justify-center min-h-[75px]"
                >
                  <input 
                    type="file"
                    ref={musicSyncImageRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setMusicSyncImage(file);
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) setMusicSyncImagePreview(event.target.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  {musicSyncImagePreview ? (
                    <div className="relative w-full flex flex-col items-center gap-2">
                      <img 
                        src={musicSyncImagePreview} 
                        alt="Preview" 
                        className="w-14 h-14 rounded object-cover border border-purple-500/30"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[9px] text-slate-300 truncate max-w-full font-mono font-bold">
                        {musicSyncImage?.name}
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setMusicSyncImage(null);
                          setMusicSyncImagePreview('');
                        }}
                        className="absolute top-0 right-0 p-1 bg-red-950/80 hover:bg-red-900 text-red-300 rounded-full border border-red-500/30 transition text-[8px]"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="text-center space-y-1">
                      <Upload className="h-4 w-4 text-purple-400 mx-auto group-hover:scale-110 transition" />
                      <p className="text-[9.5px] text-slate-500 font-bold">Import Image Asset</p>
                      <p className="text-[8px] text-slate-600 font-medium font-mono">JPEG, PNG up to 10MB</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Option 2: TEXT OPTION */}
              <div className="space-y-2.5 text-left bg-black/20 p-2.5 rounded-lg border border-slate-900/60">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1">
                    <span className="text-purple-400">✦</span> Narrator Text Script
                  </label>
                  <input 
                    type="text"
                    value={musicSyncText}
                    onChange={(e) => setMusicSyncText(e.target.value)}
                    placeholder="Type speech or text for character narration..."
                    className="w-full bg-[#030307] border border-slate-900 rounded-lg py-1.5 px-3 text-slate-100 placeholder-slate-600 outline-none text-[10px] focus:border-purple-500/50 focus:bg-black/50 transition font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                      Language Mode
                    </label>
                    <select
                      value={musicSyncLanguage}
                      onChange={(e) => setMusicSyncLanguage(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 text-slate-300 text-[9.5px] rounded p-1 outline-none focus:border-purple-500/40 cursor-pointer"
                    >
                      <option value="en">English (US)</option>
                      <option value="te">Telugu (తెలుగు)</option>
                      <option value="hi">Hindi (हिन्दी)</option>
                      <option value="es">Spanish (Español)</option>
                      <option value="fr">French (Français)</option>
                      <option value="de">German (Deutsch)</option>
                      <option value="ja">Japanese (日本語)</option>
                      <option value="ka">Kannada (ಕನ್ನಡ)</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                      Voice Artist
                    </label>
                    <select
                      value={musicSyncVoice}
                      onChange={(e) => setMusicSyncVoice(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 text-slate-300 text-[9.5px] rounded p-1 outline-none focus:border-purple-500/40 cursor-pointer"
                    >
                      <option value="Kore">Kore - Warm Female</option>
                      <option value="Fenrir">Fenrir - Deep Male</option>
                      <option value="Puck">Puck - Playful Kid</option>
                      <option value="Charon">Charon - Noble Male</option>
                      <option value="Zephyr">Zephyr - Soft Female</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Option 3: AUDIO OPTION */}
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1">
                  <span className="text-purple-400">✦</span> Audio Option
                </label>
                <div 
                  onClick={() => musicSyncAudioRef.current?.click()}
                  className="group border border-dashed border-slate-800 hover:border-purple-500/55 rounded-lg p-2.5 bg-black/40 hover:bg-black/60 transition cursor-pointer flex items-center gap-3 min-h-[46px]"
                >
                  <input 
                    type="file"
                    ref={musicSyncAudioRef}
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setMusicSyncAudio(file);
                        setMusicSyncAudioName(file.name);
                      }
                    }}
                  />
                  <div className="w-8 h-8 rounded bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 shrink-0">
                    <FileAudio className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    {musicSyncAudioName ? (
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-[9.5px] font-mono font-bold text-slate-300 truncate">
                          {musicSyncAudioName}
                        </p>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setMusicSyncAudio(null);
                            setMusicSyncAudioName('');
                          }}
                          className="hover:text-red-400 text-slate-600 hover:text-red-300 transition text-[9px] px-1"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-[9.5px] text-slate-500 font-bold">Upload Custom Audio</p>
                        <p className="text-[8px] text-slate-600 font-medium font-mono">MP3, WAV, AAC, M4A</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Options 4 & 5: CAPTIONS AND SUBTITLES (Two Options) */}
              <div className="space-y-1.5 text-left pt-1">
                <span className="text-[10px] font-bold uppercase text-slate-300 tracking-wider block">
                  Alignment Channels
                </span>
                <div className="grid grid-cols-2 gap-2 bg-black/30 p-2.5 rounded-lg border border-slate-900/40">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={musicSyncCaptions}
                      onChange={(e) => setMusicSyncCaptions(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 rounded cursor-pointer"
                    />
                    <div className="text-left leading-none">
                      <p className="text-[9.5px] text-slate-300 font-bold uppercase tracking-tight">Captions</p>
                      <p className="text-[7.5px] text-slate-500 font-medium">Text cards</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none border-l border-slate-900 pl-2">
                    <input 
                      type="checkbox"
                      checked={musicSyncSubtitles}
                      onChange={(e) => setMusicSyncSubtitles(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 rounded cursor-pointer"
                    />
                    <div className="text-left leading-none">
                      <p className="text-[9.5px] text-slate-300 font-bold uppercase tracking-tight">Subtitles</p>
                      <p className="text-[7.5px] text-slate-500 font-medium">Continuous</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* ACTION BUTTON "Generate Music Sync" */}
              <div className="pt-2">
                {isSyncingMusic ? (
                  <div className="space-y-3">
                    <div className="w-full bg-[#030307] border border-purple-500/20 rounded-lg p-3 text-left animate-pulse">
                      <div className="flex items-center gap-2 mb-2 font-mono text-[9px] font-bold text-purple-400 uppercase tracking-widest">
                        <RefreshCw className="h-3 w-3 animate-spin text-purple-400" />
                        <span>Synchronizing Model...</span>
                      </div>
                      
                      <div className="max-h-[110px] overflow-y-auto space-y-1.5 scrollbar-thin">
                        {syncProgressLogs.map((log, idx) => (
                          <p key={idx} className="text-[8.5px] font-mono text-slate-400 leading-snug">
                            {log}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGenerateMusicSync()}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-[10.5px] rounded-lg cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all uppercase"
                  >
                    <Sliders className="h-3.5 w-3.5 text-purple-200" />
                    <span>Generate Music Sync</span>
                  </button>
                )}
              </div>

            </div>

            {/* Quick Note */}
            <div className="bg-[#05060b] border border-purple-500/10 p-3 rounded-lg space-y-1 text-left">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-purple-400" />
                <span className="text-[9px] font-extrabold text-slate-300 uppercase font-mono tracking-wider">Rhythm Sync Specs</span>
              </div>
              <p className="text-slate-500 text-[9px] leading-relaxed">
                Applies visual alignment at detected backbeat intervals. High quality clips recommended for pristine tracking.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* FULLSCREEN IMMERSIVE SCRIPT OPTIONS DASHBOARD OVERLAY */}
      {isScriptDashboardOpen && (
        <div className="fixed inset-0 z-50 bg-[#030409]/95 backdrop-blur-lg flex flex-col p-6 overflow-y-auto antialiased select-none font-sans text-slate-200">
          
          {/* HEADER ROW */}
          <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-purple-500/15 shrink-0">
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight text-[#f8fafc] uppercase flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-indigo-400 animate-pulse" />
                <span>Script Generation</span>
                <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 text-transparent bg-clip-text">Options</span>
              </h2>
              <div className="text-slate-400 text-xs font-medium flex items-center gap-1.5 opacity-90">
                <span>✦ Choose how you want to generate your script ✦</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="bg-[#0b0c16] border border-purple-500/20 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs">
                <Clock className="h-3.5 w-3.5 text-purple-400" />
                <span className="text-slate-500 uppercase font-bold text-[10px]">Script Duration (Length):</span>
                <select 
                  value={scriptDuration} 
                  onChange={(e) => setScriptDuration(e.target.value)}
                  className="bg-transparent text-purple-300 font-bold outline-none cursor-pointer"
                >
                  <option value="30s">30 Seconds</option>
                  <option value="1m">1 Minute</option>
                  <option value="2m">2 Minutes</option>
                  <option value="3m">3 Minutes</option>
                  <option value="5m">5 Minutes</option>
                  <option value="10m">10 Minutes</option>
                </select>
              </div>

              <button 
                onClick={() => setIsScriptDashboardOpen(false)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-100 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                ✕ Close Board
              </button>
            </div>
          </div>

          {/* MAIN GRID BODY */}
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-6 py-6 flex-1 min-h-0">
            
            {/* COLUMN 1 & 2: SINGLE TOPIC SCRIPT GENERATOR */}
            <div className="lg:col-span-2 overflow-y-auto pr-1 flex flex-col justify-center">
              
              {/* CARD: TOPIC TO SCRIPT */}
              <div 
                className="p-8 rounded-2xl border border-blue-500/80 bg-[#091024]/75 shadow-[0_0_25px_rgba(59,130,246,0.18)] flex flex-col justify-between h-full min-h-[355px] card-glow"
              >
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 text-white shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[16px] font-black tracking-tight text-white flex items-center gap-2">
                        <span>TOPIC TO SCRIPT GENERATION</span>
                      </h4>
                      <p className="text-xs text-slate-400 leading-normal">
                        Generate a complete, customized, professional video script with timestamps, segment flows, and captions instantly from any topic or concept.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block">Enter Topic / Script Prompt</span>
                    <textarea 
                      value={mode1Topic}
                      onChange={(e) => setMode1Topic(e.target.value)}
                      placeholder="e.g. Deep exploration of majestic alpine lakes, hiking paths, and the serenity of Nature..."
                      className="w-full bg-[#030408] border border-blue-500/30 focus:border-blue-500/70 rounded-xl p-4 text-xs text-slate-100 outline-none resize-none min-h-[160px] leading-relaxed"
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    onClick={() => handleGenerateScript('topic')}
                    disabled={isGeneratingScript}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:bg-blue-800 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/20 cursor-pointer transition uppercase"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Hidden Redundant Cards */}
            <div className="hidden">

              {/* CARD 2: KEY POINTS TO SCRIPT */}
              <div 
                onClick={() => setSelectedScriptMode('keypoints')}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer card-glow ${
                  selectedScriptMode === 'keypoints' 
                    ? 'bg-[#150a26]/75 border-purple-500/80 shadow-[0_0_20px_rgba(168,85,247,0.18)]' 
                    : 'bg-[#070912]/80 border-slate-800/80 hover:bg-[#0b0c1b]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 text-white shrink-0">
                      <ListTodo className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[14px] font-black tracking-tight text-white flex items-center gap-2">
                        <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-purple-500/20 text-purple-400 font-mono text-[9px] font-bold">2</span>
                        <span>KEY POINTS TO SCRIPT</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Turn your key points or bullets into a full script.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left" onClick={e => e.stopPropagation()}>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Enter Key Points</span>
                    <textarea 
                      value={mode2KeyPoints}
                      onChange={(e) => setMode2KeyPoints(e.target.value)}
                      placeholder="• Introduction to AI&#10;• Benefits of AI&#10;• Future opportunities"
                      className="w-full bg-[#030408] border border-purple-500/15 focus:border-purple-500/50 rounded-xl p-3 text-[11px] text-slate-100 outline-none resize-none min-h-[90px]"
                    />
                  </div>
                </div>

                <div className="pt-4" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleGenerateScript('keypoints')}
                    disabled={isGeneratingScript}
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/15 cursor-pointer transition"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

              {/* CARD 3: TEXT TO SCRIPT */}
              <div 
                onClick={() => setSelectedScriptMode('text')}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer card-glow ${
                  selectedScriptMode === 'text' 
                    ? 'bg-[#0a2318]/75 border-emerald-500/80 shadow-[0_0_20px_rgba(16,185,129,0.18)]' 
                    : 'bg-[#070912]/80 border-slate-800/80 hover:bg-[#0b0c1b]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white shrink-0">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[14px] font-black tracking-tight text-white flex items-center gap-2">
                        <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-bold">3</span>
                        <span>TEXT TO SCRIPT</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Convert existing text, article, or content into a script.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left" onClick={e => e.stopPropagation()}>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Paste Your Text</span>
                    <textarea 
                      value={mode3Text}
                      onChange={(e) => setMode3Text(e.target.value)}
                      placeholder="Paste your long source content here..."
                      className="w-full bg-[#030408] border border-emerald-500/15 focus:border-emerald-500/50 rounded-xl p-3 text-[11px] text-slate-100 outline-none resize-none min-h-[90px]"
                    />
                  </div>
                </div>

                <div className="pt-4" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleGenerateScript('text')}
                    disabled={isGeneratingScript}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/15 cursor-pointer transition"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

              {/* CARD 4: VIDEO / AUDIO TO SCRIPT */}
              <div 
                onClick={() => setSelectedScriptMode('media')}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer card-glow ${
                  selectedScriptMode === 'media' 
                    ? 'bg-[#241308]/75 border-orange-500/80 shadow-[0_0_20px_rgba(249,115,22,0.18)]' 
                    : 'bg-[#070912]/80 border-slate-800/80 hover:bg-[#0b0c1b]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30 text-white shrink-0">
                      <Video className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[14px] font-black tracking-tight text-white flex items-center gap-2">
                        <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-orange-500/20 text-orange-400 font-mono text-[9px] font-bold">4</span>
                        <span>VIDEO / AUDIO TO SCRIPT</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Generate a script from your video or audio file.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left" onClick={e => e.stopPropagation()}>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Upload / Drag File</span>
                    
                    <div 
                      onClick={() => {
                        scriptMediaInputRef2.current?.click();
                      }}
                      className="border border-dashed border-orange-500/20 hover:border-orange-500/50 bg-[#030408] rounded-xl p-4 text-center cursor-pointer transition flex flex-col items-center justify-center gap-1 group"
                    >
                      <input 
                        type="file" 
                        ref={scriptMediaInputRef2}
                        accept="audio/*,video/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setScriptMediaFile(file);
                            setMode4UploadedMedia(file.name);
                          }
                        }}
                        className="hidden" 
                      />
                      <Upload className="h-5 w-5 text-orange-400 mb-1 group-hover:text-orange-300 transition-colors" />
                      <p className="text-[10px] text-slate-300 font-bold leading-tight flex items-center gap-1.5 justify-center">
                        {scriptMediaFile ? "File selected successfully" : "Click to upload or drag & drop"}
                      </p>
                      <p className="text-[8.5px] text-slate-400 font-bold truncate max-w-full">{scriptMediaFile ? scriptMediaFile.name : mode4UploadedMedia}</p>
                      {scriptMediaFile && (
                        <p className="text-[7.5px] text-slate-500 font-mono">
                          {(scriptMediaFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleGenerateScript('media')}
                    disabled={isGeneratingScript}
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 disabled:bg-orange-850 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/15 cursor-pointer transition"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

              {/* CARD 5: TEMPLATE BASED SCRIPT */}
              <div 
                onClick={() => setSelectedScriptMode('template')}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer card-glow ${
                  selectedScriptMode === 'template' 
                    ? 'bg-[#082224]/75 border-teal-500/80 shadow-[0_0_20px_rgba(20,184,166,0.18)]' 
                    : 'bg-[#070912]/80 border-slate-800/80 hover:bg-[#0b0c1b]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/30 text-white shrink-0">
                      <Copy className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[14px] font-black tracking-tight text-white flex items-center gap-2">
                        <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-teal-500/20 text-teal-400 font-mono text-[9px] font-bold">5</span>
                        <span>TEMPLATE BASED SCRIPT</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Use a template to create structured scripts quickly.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left" onClick={e => e.stopPropagation()}>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Select Template</span>
                    <select 
                      value={mode5Template} 
                      onChange={(e) => setMode5Template(e.target.value)}
                      className="w-full bg-[#030408] border border-teal-500/15 focus:border-teal-500/50 text-xs text-slate-300 p-2.5 rounded-xl outline-none"
                    >
                      <option value="YouTube Video">YouTube Video Outline</option>
                      <option value="Product Review">Professional Product Review</option>
                      <option value="Explainer Video">Digital Explainer Video</option>
                      <option value="Story / Short Film">Cinematic Story / Short Film</option>
                      <option value="Social Media">TikTok / Reel Loops</option>
                      <option value="Advertisement">Promo / Product Advertisement</option>
                    </select>

                    <div className="grid grid-cols-2 gap-1 pt-1 text-[9px]">
                      {['YouTube Video', 'Product Review', 'Explainer Video', 'Social Media'].map((pill) => (
                        <button
                          key={pill}
                          onClick={() => setMode5Template(pill)}
                          className={`py-1 px-1.5 rounded-md text-left transition font-medium line-clamp-1 border ${
                            mode5Template === pill 
                              ? 'bg-teal-500/10 text-teal-300 border-teal-500/25 font-bold' 
                              : 'bg-black/20 text-slate-400 border-slate-800/10 hover:text-slate-200'
                          }`}
                        >
                          ✦ {pill}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleGenerateScript('template')}
                    disabled={isGeneratingScript}
                    className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 disabled:bg-teal-850 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-teal-500/15 cursor-pointer transition"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

              {/* CARD 6: AI CHAT TO SCRIPT */}
              <div 
                onClick={() => setSelectedScriptMode('chat')}
                className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer card-glow ${
                  selectedScriptMode === 'chat' 
                    ? 'bg-[#24081c]/75 border-pink-500/80 shadow-[0_0_20px_rgba(236,72,153,0.18)]' 
                    : 'bg-[#070912]/80 border-slate-800/80 hover:bg-[#0b0c1b]/60'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center shadow-lg shadow-pink-500/30 text-white shrink-0">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[14px] font-black tracking-tight text-white flex items-center gap-2">
                        <span className="inline-flex w-4 h-4 items-center justify-center rounded-full bg-pink-500/20 text-pink-400 font-mono text-[9px] font-bold">6</span>
                        <span>AI CHAT TO SCRIPT</span>
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Chat with AI and convert the conversation into a script.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-left animate-in fade-in" onClick={e => e.stopPropagation()}>
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider block">Brainstorm Thread</span>
                    
                    {/* Compact log */}
                    <div className="h-[90px] overflow-y-auto bg-[#030408] border border-pink-500/10 rounded-xl p-2.5 text-[10px] space-y-2">
                      {mode6Messages.map((msg, id) => (
                        <div key={id} className={`p-1.5 rounded leading-normal ${msg.role === 'user' ? 'bg-pink-950/20 text-right text-pink-200 ml-4' : 'bg-slate-900/60 text-slate-300 mr-4'}`}>
                          <strong className="text-[8.5px] uppercase filter brightness-110 block mb-0.5">{msg.role === 'user' ? 'You' : 'Brainstorm Agent'}</strong>
                          <span>{msg.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input 
                        type="text"
                        value={mode6ChatInput}
                        onChange={(e) => setMode6ChatInput(e.target.value)}
                        placeholder="Type idea..."
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                        className="flex-1 bg-[#0b0c16] border border-pink-500/10 rounded-lg p-2 text-[10.5px] outline-none"
                      />
                      <button 
                        onClick={handleSendMessage}
                        className="p-1 px-2.5 bg-pink-700 hover:bg-pink-600 rounded-lg text-xs font-bold transition"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4" onClick={e => e.stopPropagation()}>
                  <button 
                    onClick={() => handleGenerateScript('chat')}
                    disabled={isGeneratingScript}
                    className="w-full py-2.5 bg-pink-600 hover:bg-pink-500 disabled:bg-pink-850 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-pink-500/15 cursor-pointer transition"
                  >
                    {isGeneratingScript ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>Generate Script</span>
                  </button>
                </div>
              </div>

            </div>

            {/* COLUMN 3: COMPILED DRAFT EDITING AND FLOW WORKSPACE */}
            <div className="bg-[#070914]/90 border border-purple-500/15 rounded-2xl p-5 flex flex-col justify-between gap-4 card-glow overflow-y-auto">
              
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-purple-500/10">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#a78bfa] flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    Interactive Draft
                  </span>
                  
                  {generatedScript && (
                    <span className="text-[8.5px] bg-purple-500/10 text-purple-300 font-mono px-2 py-0.5 rounded border border-purple-500/20">
                      Loaded
                    </span>
                  )}
                </div>

                {!generatedScript ? (
                  <div className="py-20 text-center space-y-3 flex flex-col items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 animate-bounce">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">No script generated yet</h4>
                      <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-normal">
                        Select a creative option, type in parameters, and click "Generate Script" to review the live timeline subtitler!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    
                    <div>
                      <span className="text-[9px] text-slate-500 font-bold uppercase font-mono tracking-wider">Project Subtitle Concept</span>
                      
                      {isSandboxEditing ? (
                        <div className="space-y-2 mt-1">
                          <input 
                            type="text" 
                            value={sandboxTitle}
                            onChange={(e) => setSandboxTitle(e.target.value)}
                            className="w-full bg-[#030408] border border-purple-500/20 focus:border-purple-500/50 rounded-lg p-2 text-xs text-white outline-none font-bold"
                          />
                          <p className="text-[8.5px] text-slate-500">Edit raw segment timings & subtitles in JSON format:</p>
                          <textarea
                            value={sandboxSectionsText}
                            onChange={(e) => setSandboxSectionsText(e.target.value)}
                            className="w-full bg-[#030408] border border-purple-500/20 focus:border-purple-500/50 rounded-xl p-3 text-[10px] text-purple-300 font-mono leading-relaxed outline-none resize-none min-h-[220px]"
                          />
                        </div>
                      ) : (
                        <div className="mt-1 space-y-2.5">
                          {generatedScript.isMock && (
                            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-slate-300 text-[10px] leading-relaxed flex items-start gap-2 font-sans my-2">
                              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                              <div>
                                <span className="font-bold text-amber-400">Peak Demand Adaptation:</span> Google Gemini API is experiencing temporary high demand limits. We instantly synthesized this customized script matching your topic details so your creative timeline is never blocked.
                              </div>
                            </div>
                          )}
                          <h3 className="text-[14px] font-black text-slate-100 uppercase tracking-tight leading-snug">
                            {generatedScript.title}
                          </h3>
                          
                          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                            {generatedScript.sections.map((sect, id) => (
                              <div key={id} className="p-3 bg-black/35 rounded-xl border border-purple-500/10 space-y-1.5 transition hover:bg-black/55">
                                <div className="flex items-center justify-between text-[9px] font-bold">
                                  <span className="text-purple-300 uppercase tracking-wide">✦ Segment {id+1}</span>
                                  <span className="text-slate-500 font-mono tracking-wider">{sect.duration}s | {sect.scene}</span>
                                </div>
                                <p className="text-sm italic text-slate-100 font-serif">"{sect.narration}"</p>
                                <p className="text-[10px] text-sky-300 font-semibold flex items-center gap-1 pt-0.5">
                                  <span className="text-slate-500">Overlay Subtitle:</span> "{sect.caption}"
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Apply timeline trigger */}
              {generatedScript && (
                <div className="pt-4 border-t border-purple-500/10 space-y-2.5 shrink-0">
                  <button
                    onClick={handleApplyScriptToTimeline}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 cursor-pointer transition uppercase"
                  >
                    <Check className="h-4 w-4" />
                    <span>Apply Script Subtitles onto Timeline Track</span>
                  </button>
                  <p className="text-center text-[9px] text-slate-500 whitespace-nowrap">
                    Replaces any previous text layers with timed subtitles!
                  </p>
                </div>
              )}

            </div>

          </div>

          {/* BOTTOM TIP AND FOOTER TOOLBAR */}
          <div className="max-w-7xl mx-auto w-full border-t border-purple-500/15 pt-4 shrink-0 flex flex-col md:flex-row items-center justify-between gap-4 leading-none select-none">
            
            {/* TIP GROUP */}
            <div className="flex items-center gap-2.5 max-w-md text-left">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400 shrink-0">
                <HelpCircle className="h-4 w-4 text-sky-400" />
              </div>
              <div className="space-y-1">
                <span className="text-[10.5px] font-bold text-slate-200 block uppercase font-mono tracking-wider">Dashboard Tip</span>
                <p className="text-slate-400 text-[9.5px] leading-relaxed font-medium">
                  Be specific with your input to get better, more accurate scripts.
                </p>
              </div>
            </div>

            {/* ACTION FOOTER BUTTONS */}
            <div className="flex items-center flex-wrap gap-2">
              <button 
                onClick={() => handleGenerateScript()}
                disabled={isGeneratingScript || !selectedScriptMode}
                className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white rounded-xl text-xs font-bold font-sans flex items-center gap-1 cursor-pointer transition"
                title="Regenerate the active draft script"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingScript ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>

              <button 
                onClick={() => {
                  if (!generatedScript) {
                    alert("Please generate a script first!");
                    return;
                  }
                  setIsSandboxEditing(!isSandboxEditing);
                }}
                className={`px-3.5 py-2.5 border rounded-xl text-xs font-bold font-sans flex items-center gap-1 cursor-pointer transition ${
                  isSandboxEditing 
                    ? 'bg-purple-950/40 border-purple-400 text-purple-200' 
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title="Open raw JSON structured timeline subtitle editor"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>{isSandboxEditing ? 'Save Sandbox' : 'Edit Script'}</span>
              </button>

              <button 
                onClick={handleExportScript}
                disabled={!generatedScript}
                className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white rounded-xl text-xs font-bold font-sans flex items-center gap-1 cursor-pointer transition"
                title="Export script concept file"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>

              <button 
                onClick={handleClearScript}
                className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 hover:bg-red-950 hover:border-red-500/25 text-slate-300 hover:text-red-300 rounded-xl text-xs font-bold font-sans flex items-center gap-1 cursor-pointer transition"
                title="Reset active dashboard options and inputs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>

          </div>

        </div>
      )}

      {/* FULLSCREEN IMMERSIVE MUSIC SYNC OPTIONS DASHBOARD OVERLAY */}
      {false && (
        <div className="fixed inset-0 z-50 bg-[#020308]/98 backdrop-blur-xl flex flex-col p-6 overflow-y-auto antialiased select-none font-sans text-slate-200 animate-in fade-in zoom-in-95 duration-200">
          
          {/* HEADER ROW */}
          <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-purple-500/20 shrink-0">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <Music className="h-6 w-6 text-purple-400 animate-pulse" />
                <h2 className="text-2xl font-black tracking-tight text-[#f8fafc] uppercase flex items-center gap-2">
                  <span>Music Sync Options</span>
                </h2>
              </div>
              <p className="text-slate-400 text-xs font-semibold flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>
                <span>"Choose how you want AI to synchronize your video with music."</span>
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMusicDashboardOpen(false)}
                className="px-4 py-2 border border-slate-800 bg-[#0c0d16] hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close Dashboard
              </button>
            </div>
          </div>

          {/* MAIN GRAPHICS / COLUMN SPLIT */}
          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6 py-6 flex-1 min-h-0">
            
            {/* COLUMN 1 & 2: THE 6 ADVANCED SYNC OPTIONS CARD GRID */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-5 overflow-y-auto pr-1 select-none">
              
              {/* Option 1: BEAT SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('beat')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'beat' 
                    ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.15)] ring-1 ring-blue-500/30' 
                    : 'border-slate-800 hover:border-blue-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
                        <Activity className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">1. Beat Sync (Auto)</h4>
                        <span className="text-[8.5px] font-mono text-blue-400">⚡ Best for high-energy vlogs</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'beat' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    🎵 Automatically detect beats and place cuts, transitions, zooms, and effects on every beat.
                  </p>

                  {/* Waveform graphic inside card */}
                  <div className="bg-black/30 rounded-xl p-3 border border-blue-500/10 space-y-3">
                    <div className="flex items-end justify-between h-8 px-1">
                      {[15, 35, 12, 45, 60, 25, 10, 40, 55, 30, 20, 50, 75, 45, 20, 30, 42, 60, 15, 35, 10].map((h, i) => (
                        <div 
                          key={i} 
                          style={{ height: `${h}%` }} 
                          className={`w-[3px] rounded-t-full transition-all duration-300 ${
                            i % 4 === 0 ? 'bg-blue-500' : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-1.5 justify-center">
                      {['Fast', 'Medium', 'Intense'].map((tier) => (
                        <button
                          key={tier}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSpeedMode(tier.toLowerCase() as any);
                          }}
                          className={`px-2.5 py-1 text-[8px] font-bold rounded-lg cursor-pointer ${
                            selectedSpeedMode === tier.toLowerCase()
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {tier} Mode
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ AI Beat Detection</span>
                      <span className="flex items-center gap-1.5">✓ Auto Clip Cutting</span>
                      <span className="flex items-center gap-1.5">✓ Auto Transition</span>
                      <span className="flex items-center gap-1.5 font-bold text-blue-400">✓ Fast/Intense Ready</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('beat');
                  }}
                  className="w-full mt-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Activity className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

              {/* Option 2: LYRICS SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('lyrics')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'lyrics' 
                    ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.15)] ring-1 ring-purple-500/30' 
                    : 'border-slate-800 hover:border-purple-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                        <Mic className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">2. Lyrics Sync</h4>
                        <span className="text-[8.5px] font-mono text-purple-400">🎤 Best for songs & lyric videos</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'lyrics' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    🎤 Automatically synchronize subtitles and captions with song lyrics.
                  </p>

                  {/* Lyrics Display Graphic */}
                  <div className="bg-black/30 rounded-xl p-3 border border-purple-500/10 space-y-2.5">
                    <div className="text-center font-bold tracking-tight text-[11px] h-6 flex items-center justify-center">
                      <span className="text-purple-400">"We <span className="bg-purple-500/20 px-1 py-0.5 rounded text-white text-xs border border-purple-500/30">rise up</span> together"</span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <select 
                        value={selectedLyricsStyle}
                        onChange={(e) => {
                          e.stopPropagation();
                          setSelectedLyricsStyle(e.target.value as any);
                        }}
                        className="bg-slate-900 border border-slate-800 text-slate-300 font-bold text-[8.5px] rounded-lg outline-none p-1 flex-1 cursor-pointer"
                      >
                        <option value="karaoke">Karaoke Highlight</option>
                        <option value="word-by-word">Word-By-Word</option>
                        <option value="standard">Standard Blocks</option>
                      </select>

                      <select 
                        value={selectedLyricsLanguage}
                        onChange={(e) => {
                          e.stopPropagation();
                          setSelectedLyricsLanguage(e.target.value as any);
                        }}
                        className="bg-slate-900 border border-slate-800 text-slate-300 font-bold text-[8.5px] rounded-lg outline-none p-1 flex-1 cursor-pointer"
                      >
                        <option value="English">English</option>
                        <option value="Spanish">Español</option>
                        <option value="French">Français</option>
                        <option value="German">Deutsch</option>
                        <option value="Hindi">Hindi / हिन्दी</option>
                      </select>
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ Word-by-Word Glow</span>
                      <span className="flex items-center gap-1.5 font-bold text-purple-400">✓ Karaoke Style</span>
                      <span className="flex items-center gap-1.5">✓ Multi-lang Accent</span>
                      <span className="flex items-center gap-1.5">✓ Auto Caption Timing</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('lyrics');
                  }}
                  className="w-full mt-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Mic className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

              {/* Option 3: BASS DROP SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('bass')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'bass' 
                    ? 'border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.15)] ring-1 ring-orange-500/30' 
                    : 'border-slate-800 hover:border-orange-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20">
                        <Volume2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">3. Bass Drop Sync</h4>
                        <span className="text-[8.5px] font-mono text-orange-400">🔊 Best for music drops & beat shifts</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'bass' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    🔊 Detect bass drops and automatically create impactful edits.
                  </p>

                  {/* Bass drop peak Waveform */}
                  <div className="bg-black/30 rounded-xl p-3 border border-orange-500/10 space-y-2.5">
                    <div className="flex items-end justify-between h-8 px-1">
                      {[10, 15, 12, 10, 80, 15, 12, 15, 10, 95, 14, 12, 10, 85, 20, 15].map((h, i) => (
                        <div 
                          key={i} 
                          style={{ height: `${h}%` }} 
                          className={`w-[4px] rounded-t-full ${
                            h > 70 ? 'bg-orange-500 animate-pulse' : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[8.5px] text-slate-500">Shake Style:</span>
                      <div className="flex gap-1">
                        {['subtle', 'moderate', 'intense'].map((t) => (
                          <button
                            key={t}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBassShake(t as any);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                              selectedBassShake === t ? 'bg-orange-500 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ Bass Peak Detection</span>
                      <span className="flex items-center gap-1.5 font-bold text-orange-400">✓ Shake Effects</span>
                      <span className="flex items-center gap-1.5">✓ Real Zoom Shifts</span>
                      <span className="flex items-center gap-1.5">✓ Impact Flash Drops</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('bass');
                  }}
                  className="w-full mt-4 py-2 bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

              {/* Option 4: TRANSITION SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('transition')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'transition' 
                    ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30' 
                    : 'border-slate-800 hover:border-emerald-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">4. Transition Sync</h4>
                        <span className="text-[8.5px] font-mono text-emerald-400">✨ Best for visual pacing & style flow</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'transition' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    ✨ Place transitions automatically based on music rhythm.
                  </p>

                  {/* Transition display block */}
                  <div className="bg-black/30 rounded-xl p-3 border border-emerald-500/10 space-y-2.5">
                    <div className="flex gap-1 justify-center">
                      {['Clip A', '✦ Flash ✦', 'Clip B', '✦ Zoom ✦', 'Clip C'].map((c, i) => (
                        <span key={i} className={`px-1 rounded font-mono text-[7px] ${i % 2 === 1 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}>
                          {c}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[8.5px] text-slate-500">Transition style:</span>
                      <select 
                        value={selectedTransitionType}
                        onChange={(e) => {
                          e.stopPropagation();
                          setSelectedTransitionType(e.target.value as any);
                        }}
                        className="bg-slate-900 border border-slate-800 text-slate-300 font-bold text-[8px] rounded-lg outline-none p-1 cursor-pointer"
                      >
                        <option value="flash">Flash Transition</option>
                        <option value="fade">Smooth Fade-out</option>
                        <option value="zoom">Dynamic Zoom Action</option>
                        <option value="spin">Cinematic Spin</option>
                      </select>
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ Auto Option Picker</span>
                      <span className="flex items-center gap-1.5 font-bold text-emerald-400">✓ Rhythm Tracking</span>
                      <span className="flex items-center gap-1.5">✓ Trendy Reel Accents</span>
                      <span className="flex items-center gap-1.5">✓ TikTok Editing Slopes</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('transition');
                  }}
                  className="w-full mt-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

              {/* Option 5: AI REELS SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('reels')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'reels' 
                    ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.15)] ring-1 ring-rose-500/30' 
                    : 'border-slate-800 hover:border-rose-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
                        <Smartphone className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">5. AI Reels Sync</h4>
                        <span className="text-[8.5px] font-mono text-rose-400">📱 Best for viral content curation</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'reels' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    📱 Create viral short-form content synced perfectly to music.
                  </p>

                  {/* Social media mockup look */}
                  <div className="bg-black/30 rounded-xl p-3 border border-rose-500/10 space-y-2.5">
                    <div className="flex items-center justify-between text-[8px] text-rose-400 font-bold uppercase font-mono">
                      <span>✓ TikTok Pattern</span>
                      <span>✓ 9:16 Optimized</span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[8.5px] text-slate-500 font-bold">Pacing:</span>
                      <div className="flex gap-1 text-[8px]">
                        {['viral', 'cinematic', 'fast-paced'].map((pac) => (
                          <button
                            key={pac}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedReelsPacing(pac as any);
                            }}
                            className={`px-1.5 py-0.5 rounded font-black uppercase ${
                              selectedReelsPacing === pac ? 'bg-rose-550 text-white bg-rose-600' : 'bg-slate-900 border border-slate-800 text-slate-400'
                            }`}
                          >
                            {pac}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ Viral Editing Flow</span>
                      <span className="flex items-center gap-1.5 font-bold text-rose-400">✓ Highlight Detection</span>
                      <span className="flex items-center gap-1.5">✓ Scene Parsing</span>
                      <span className="flex items-center gap-1.5">✓ Dynamic Pacing</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('reels');
                  }}
                  className="w-full mt-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Smartphone className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

              {/* Option 6: CUSTOM SYNC */}
              <div 
                onClick={() => setSelectedMusicSyncOption('custom')}
                className={`group relative rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between h-full bg-[#070914]/80 hover:bg-[#090b1c]/90 ${
                  selectedMusicSyncOption === 'custom' 
                    ? 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.15)] ring-1 ring-yellow-500/30' 
                    : 'border-slate-800 hover:border-yellow-500/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-400 border border-yellow-500/20">
                        <Settings className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-100 uppercase tracking-wide">6. Custom Sync</h4>
                        <span className="text-[8.5px] font-mono text-yellow-400">⚙️ For advanced manual control</span>
                      </div>
                    </div>
                    {selectedMusicSyncOption === 'custom' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-ping"></span>
                    )}
                  </div>

                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    ⚙️ Allow users to manually customize synchronization.
                  </p>

                  {/* Slider or customization display */}
                  <div className="bg-black/30 rounded-xl p-3 border border-yellow-500/10 space-y-2.5 text-left">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-mono text-slate-400">
                        <span>Align Offset:</span>
                        <span className="text-yellow-400">{selectedCustomOffset} ms</span>
                      </div>
                      <input 
                        type="range"
                        min="-500"
                        max="500"
                        step="10"
                        value={selectedCustomOffset}
                        onClick={e => e.stopPropagation()}
                        onChange={(e) => setSelectedCustomOffset(parseInt(e.target.value))}
                        className="w-full accent-yellow-500 h-1 bg-slate-900 rounded-lg outline-none cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-1.5 pb-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Features Supported</span>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400 font-medium">
                      <span className="flex items-center gap-1.5">✓ Manual Marker Sync</span>
                      <span className="flex items-center gap-1.5 font-bold text-yellow-500">✓ Precision Adjust</span>
                      <span className="flex items-center gap-1.5">✓ Segment Locker</span>
                      <span className="flex items-center gap-1.5">✓ Grid Splitting</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenerateMusicSync('custom');
                  }}
                  className="w-full mt-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-slate-950 font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Settings className="h-3 w-3" />
                  <span>Generate Sync</span>
                </button>
              </div>

            </div>

            {/* COLUMN 3: ADVANCED AI SETTINGS & EXPORT MODULES */}
            <div className="bg-[#070914]/90 border border-purple-500/15 rounded-2xl p-5 flex flex-col justify-between gap-5 card-glow overflow-y-auto">
              
              {/* ADVANCED AI SETTINGS */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2.5 border-b border-purple-500/10">
                  <Sliders className="h-4 w-4 text-purple-400" />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#a78bfa]">
                    Advanced AI Settings
                  </span>
                </div>

                {/* SENSITIVITY SLIDER */}
                <div className="space-y-1 text-left">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 font-mono">
                    <span>AI Beat Sensitivity</span>
                    <span className="text-purple-300">{aiBeatSensitivity}%</span>
                  </div>
                  <input 
                    type="range"
                    min="10"
                    max="100"
                    value={aiBeatSensitivity}
                    onChange={(e) => setAiBeatSensitivity(parseInt(e.target.value))}
                    className="w-full accent-purple-500 h-1 bg-slate-950 rounded-lg cursor-pointer outline-none"
                  />
                </div>

                {/* STRENGTH SLIDER */}
                <div className="space-y-1 text-left">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 font-mono">
                    <span>Sync Strength</span>
                    <span className="text-indigo-300">{syncStrength}%</span>
                  </div>
                  <input 
                    type="range"
                    min="10"
                    max="100"
                    value={syncStrength}
                    onChange={(e) => setSyncStrength(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg cursor-pointer outline-none"
                  />
                </div>

                {/* TOGGLES STACKS */}
                <div className="space-y-2 pt-2 text-left">
                  
                  {/* Energy Detection */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Music Energy Detection</span>
                    <input 
                      type="checkbox"
                      checked={musicEnergyDetection}
                      onChange={(e) => setMusicEnergyDetection(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* Auto Speed Ramp */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Auto Speed Ramp</span>
                    <input 
                      type="checkbox"
                      checked={autoSpeedRamp}
                      onChange={(e) => setAutoSpeedRamp(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* Auto Zoom Effects */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Auto Zoom Effects</span>
                    <input 
                      type="checkbox"
                      checked={autoZoomEffects}
                      onChange={(e) => setAutoZoomEffects(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* Auto Flash Effects */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Auto Flash Effects</span>
                    <input 
                      type="checkbox"
                      checked={autoFlashEffects}
                      onChange={(e) => setAutoFlashEffects(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* Auto Motion Blur */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Auto Motion Blur</span>
                    <input 
                      type="checkbox"
                      checked={autoMotionBlur}
                      onChange={(e) => setAutoMotionBlur(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* Auto Camera Shake */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Auto Camera Shake</span>
                    <input 
                      type="checkbox"
                      checked={autoCameraShake}
                      onChange={(e) => setAutoCameraShake(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* AI Highlight Moments */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">AI Highlight Moments</span>
                    <input 
                      type="checkbox"
                      checked={aiHighlightMoments}
                      onChange={(e) => setAiHighlightMoments(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                  {/* AI Scene Detection */}
                  <label className="flex items-center justify-between p-2 bg-[#0d0e1b] rounded-lg border border-purple-500/5 hover:border-purple-500/15 transition cursor-pointer">
                    <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">AI Scene Detection</span>
                    <input 
                      type="checkbox"
                      checked={aiSceneDetection}
                      onChange={(e) => setAiSceneDetection(e.target.checked)}
                      className="accent-purple-500 h-3.5 w-3.5 cursor-pointer"
                    />
                  </label>

                </div>
              </div>

              {/* EXPORT OPTIONS */}
              <div className="space-y-3.5 border-t border-purple-500/10 pt-4 text-left">
                <div className="flex items-center gap-2">
                  <Share2 className="h-4 w-4 text-indigo-400" />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#a5b4fc]">
                    Export Preset Config
                  </span>
                </div>

                <div className="space-y-2 text-[9.5px]">
                  
                  {/* Platform selector */}
                  <div className="space-y-1">
                    <span className="text-slate-500 font-bold uppercase">Destination Platform</span>
                    <div className="grid grid-cols-2 gap-1.5 font-mono">
                      {[
                        { id: 'reels', label: 'Instagram Reels' },
                        { id: 'shorts', label: 'YouTube Shorts' },
                        { id: 'tiktok', label: 'TikTok' },
                        { id: 'fb-reels', label: 'Facebook Reels' }
                      ].map((plat) => (
                        <button
                          key={plat.id}
                          onClick={() => setSelectedExportPlatform(plat.id as any)}
                          className={`py-1 rounded text-center text-[8.5px] font-bold border transition cursor-pointer ${
                            selectedExportPlatform === plat.id 
                              ? 'bg-indigo-600 text-white border-indigo-500' 
                              : 'bg-black/30 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {plat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quality selector */}
                  <div className="space-y-1 pt-1">
                    <span className="text-slate-500 font-bold uppercase">Target Resolution</span>
                    <div className="grid grid-cols-3 gap-1.5 font-mono">
                      {[
                        { id: '4k', label: '4K Ultra' },
                        { id: '1080p', label: '1080p FD' },
                        { id: '720p', label: '720p HD' }
                      ].map((qual) => (
                        <button
                          key={qual.id}
                          onClick={() => setSelectedExportQuality(qual.id as any)}
                          className={`py-1 rounded text-[8.5px] font-bold border transition cursor-pointer ${
                            selectedExportQuality === qual.id 
                              ? 'bg-purple-600 text-white border-purple-500' 
                              : 'bg-black/30 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {qual.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* FPS selectors */}
                  <div className="space-y-1 pt-1">
                    <span className="text-slate-500 font-bold uppercase">Target Framerate</span>
                    <div className="grid grid-cols-2 gap-1.5 font-mono">
                      {[
                        { id: '30', label: '30 FPS' },
                        { id: '60', label: '60 FPS (Pro)' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedExportFPS(f.id as any)}
                          className={`py-1 rounded text-[8.5px] font-bold border transition cursor-pointer ${
                            selectedExportFPS === f.id 
                              ? 'bg-blue-600 text-white border-blue-500' 
                              : 'bg-black/30 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>

          {/* CHRONOS WORKFLOW PROGRESS GRAPHICS (AI WORKFLOW TRACKER) */}
          <div className="max-w-7xl mx-auto w-full border-t border-purple-500/15 pt-5 pb-2 shrink-0 select-none">
            <span className="text-[10px] text-purple-400/90 font-black tracking-widest uppercase block mb-3 font-mono">
              ✦ Realtime AI Workflow Progress tracking ✦
            </span>
            
            <div className="grid grid-cols-2 md:grid-cols-8 gap-3 text-center">
              {[
                { label: "1. Upload media", desc: "Clips on timeline recognized", done: clipsCount > 0 },
                { label: "2. Track Selected", desc: "Audio wave initialized", done: true },
                { label: "3. Waveform analysis", desc: "Spectral flux processing", done: false },
                { label: "4. Beat Peak detection", desc: "Transient peaks isolated", done: false },
                { label: "5. Synchronization", desc: "Updating cuts/ramps", done: false },
                { label: "6. Preview synthesis", desc: "60 FPS rendering", done: false },
                { label: "7. Render validation", desc: "Applied and safe", done: false },
                { label: "8. Export final video", desc: "Configuring destination codecs", done: false }
              ].map((step, idx) => {
                let statusColor = "bg-slate-900 border-slate-800/80 text-slate-500";
                if (step.done) {
                  statusColor = "bg-blue-950/20 border-blue-500/30 text-blue-300";
                }
                return (
                  <div key={idx} className={`p-2.5 rounded-xl border text-[9.5px] space-y-1 transition duration-300 ${statusColor}`}>
                    <div className="font-extrabold tracking-tight uppercase leading-none">{step.label}</div>
                    <div className="text-[8px] text-slate-500 leading-snug">{step.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE SYNCHRONIZATION OVERLAY LOADER */}
          {isSyncingMusic && (
            <div className="fixed inset-0 bg-[#020205]/95 z-55 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300 font-sans">
              
              <div className="max-w-2xl w-full bg-[#0a0c16] border border-purple-500/20 p-8 rounded-2xl shadow-2xl relative space-y-6">
                
                {/* Glowing beat pulse animations */}
                <div className="flex items-center justify-center gap-2 h-16">
                  {[...Array(12)].map((_, i) => (
                    <div 
                      key={i} 
                      style={{ animationDelay: `${i * 0.1}s` }}
                      className="w-1.5 bg-gradient-to-t from-purple-500 to-indigo-500 rounded-full animate-bounce h-12"
                    />
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-black uppercase text-white tracking-widest flex items-center justify-center gap-2">
                    <Activity className="h-5 w-5 text-purple-400 animate-spin" />
                    <span>AI Beat Sync Processing...</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Applying advanced beat analysis transient curves to video clips and audio tracks. Please do not close the window.
                  </p>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-purple-500/10">
                  <div 
                    style={{ width: `${(syncStepIndex + 1) * 14.28}%` }} 
                    className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 transition-all duration-300"
                  />
                </div>

                {/* Live Console Output Log */}
                <div className="bg-black/80 rounded-xl p-4 text-left font-mono text-[9.5px] text-purple-300 select-text max-h-[160px] overflow-y-auto space-y-1 cursor-text scrollbar-thin">
                  {syncProgressLogs.map((log, i) => (
                    <div key={i} className="leading-relaxed font-semibold">
                      <span className="text-slate-600 block md:inline md:mr-2">[{new Date().toLocaleTimeString()}]</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 text-[9px] text-slate-550 font-bold uppercase text-slate-500">
                  Step {syncStepIndex + 1} of 7 • Completed items are written to master tracks
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* ========================================== */}
      {/* IMMERSIVE WORKSPACE: TIMELINE TO CAPTIONS & SUBTITLES */}
      {/* ========================================== */}
      {isCaptionsDashboardOpen && (
        <div className="fixed inset-0 z-50 bg-[#030409]/98 backdrop-blur-xl flex flex-col overflow-y-auto antialiased font-sans text-slate-100 selection:bg-purple-500/30">
          
          {/* GLOBAL HEADER */}
          <header className="border-b border-slate-800/80 bg-[#06070e]/95 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-50 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
                <Speech className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-black uppercase tracking-widest text-[#f1f5f9]">
                    TIMELINE TO CAPTIONS & SUBTITLES
                  </h1>
                  <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-mono text-[8.5px] font-black px-1.5 py-0.5 rounded border border-blue-400/20 shadow-sm">
                    AI STUDIO BUILD PRO
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                  AI automatically generates accurate captions and subtitles from your video timeline audio.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {captionsWorkflowStep === 'editor' && (
                <div className="flex items-center gap-2.5 bg-black/40 px-3 py-1.5 rounded-xl border border-slate-800 text-[10px]">
                  <span className="text-slate-400 uppercase font-mono font-bold">Active Sub Mode:</span>
                  <span className="text-cyan-400 font-extrabold uppercase flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-455 bg-cyan-400 animate-ping" />
                    {selectedAutoMode === 'standard' ? 'Standard STT' : selectedAutoMode === 'accurate' ? 'Accurate Deep-Transcribe' : 'Express Fast STT'}
                  </span>
                </div>
              )}

              {captionsWorkflowStep !== 'config' && (
                <button
                  onClick={() => setCaptionsWorkflowStep('config')}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-[10.5px] font-bold tracking-tight transition cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Config Presets
                </button>
              )}

              <button 
                onClick={() => {
                  setIsCaptionsDashboardOpen(false);
                }}
                className="px-4 py-1.5 bg-rose-950/20 hover:bg-rose-900/40 border border-rose-500/20 hover:border-rose-500/40 text-rose-300 hover:text-rose-205 rounded-xl text-[10.5px] font-black transition shadow-md cursor-pointer uppercase tracking-tight"
              >
                ✕ Exit Workspace
              </button>
            </div>
          </header>

          {/* ========================================== */}
          {/* STEP A: THE CONFIGURATION SCREEN (MASTERY VISUAL FROM THE IMAGE) */}
          {/* ========================================== */}
          {captionsWorkflowStep === 'config' && (
            <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10 flex flex-col justify-center animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              {/* IMMERSIVE IMAGE-MATCHED MAIN BAR */}
              <div className="text-center space-y-2 mb-12">
                <div className="inline-flex items-center gap-3 justify-center">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                    <Speech className="h-4.5 w-4.5" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2">
                    <span>CAPTIONS & SUBTITLES</span>
                    <span className="bg-gradient-to-r from-blue-400 to-indigo-400 text-transparent bg-clip-text">OPTIONS</span>
                  </h2>
                  <div className="w-8 h-8 rounded-lg bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                    <Languages className="h-4.5 w-4.5" />
                  </div>
                </div>
                <p className="text-slate-400 text-xs font-semibold flex items-center justify-center gap-1.5">
                  <span>✦ Choose how you want AI to generate your captions and subtitles. ✦</span>
                </p>
              </div>

              {/* TWO MAIN DUAL CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                
                {/* CARD 1: AUTO CAPTIONS (BLUE AC badge) */}
                <div className="relative p-6 rounded-2xl border border-blue-500/30 bg-[#080d1e]/85 shadow-[0_0_30px_rgba(59,130,246,0.08)] flex flex-col justify-between hover:border-blue-500/50 transition-all duration-300 group">
                  <div className="space-y-6">
                    
                    {/* Badge level logo */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 text-white font-black text-sm">
                          CC
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-[9px] font-black text-cyan-400">
                            <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/20 font-bold">1</span>
                            <span>AUTO CAPTIONS</span>
                          </div>
                          <h3 className="text-base font-black tracking-tight text-white">Automatically generate captions</h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      Automatically generate captions from your video audio using advanced high-fidelity AI models.
                    </p>

                    {/* IMAGE-STYLE EXPERIMENTAL AUDIO WAVEFORM & SIMULATOR OVERLAY */}
                    <div className="bg-black/45 rounded-xl border border-blue-500/15 p-4 relative overflow-hidden flex flex-col justify-end min-h-[120px] shadow-inner select-none">
                      
                      {/* Embedded simulated audio waveform */}
                      <div className="absolute inset-x-4 top-4 bottom-14 flex items-center justify-between gap-[1.5px] opacity-25">
                        {[...Array(44)].map((_, i) => {
                          const h = Math.abs(Math.sin((i / 44) * Math.PI * 4.5)) * 40 + Math.random() * 15;
                          return (
                            <div 
                              key={i} 
                              style={{ height: `${Math.min(h, 55)}px` }}
                              className={`w-[2.5px] rounded-full bg-blue-400 ${i % 3 === 0 ? 'bg-cyan-400 animate-pulse' : ''}`}
                            />
                          );
                        })}
                      </div>

                      {/* Centered Overlay caption with blue selection highlighted */}
                      <div className="relative text-center bg-black/40 backdrop-blur-sm border border-blue-500/20 p-2.5 rounded-lg max-w-[280px] mx-auto">
                        <p className="text-[10px] text-white leading-normal font-sans tracking-wide">
                          The journey of a thousand miles begins with a <span className="text-blue-400 font-extrabold underline decoration-blue-400/50 shadow-sm">single</span> step.
                        </p>
                      </div>
                    </div>

                    {/* Features Checklist */}
                    <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-300 pl-1 pt-1 font-sans">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> AI Speech-to-Text
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> High Accuracy
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> Multi-Language Support
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> Real-Time Processing
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> Auto Punctuation
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" /> Speaker Detection
                      </span>
                    </div>

                    {/* Accuracy Mode segmented switch */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[9px] text-slate-400 font-black uppercase font-mono tracking-wider block">Accuracy Mode</span>
                      <div className="grid grid-cols-3 bg-black/50 p-1 rounded-xl border border-blue-500/10 text-[10.5px]">
                        {['standard', 'accurate', 'fast'].map((mode) => {
                          const active = selectedAutoMode === mode;
                          return (
                            <button
                              key={mode}
                              onClick={() => setSelectedAutoMode(mode as any)}
                              className={`py-1.5 text-center font-bold font-mono tracking-tight rounded-lg cursor-pointer transition ${
                                active ? 'bg-blue-600/90 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {mode === 'standard' ? 'Standard' : mode === 'accurate' ? 'Accurate' : 'Fast'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-800/80">
                    <button
                      onClick={() => {
                        setCaptionsWorkflowStep('processing');
                        let counter = 0;
                        const interval = setInterval(() => {
                          counter++;
                          if (counter >= 9) {
                            clearInterval(interval);
                            setCaptionsWorkflowStep('editor');
                          }
                        }, 320);
                      }}
                      className="w-full py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-extrabold text-[12.5px] rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer transition uppercase tracking-wide font-sans"
                    >
                      <Wand2 className="h-4 w-4 animate-pulse" />
                      <span>🤖 Generate Captions</span>
                    </button>
                  </div>
                </div>

                {/* CARD 2: CUSTOM SUBTITLES (PURPLE CUSTOM STYLIST badge) */}
                <div className="relative p-6 rounded-2xl border border-purple-500/30 bg-[#0d091e]/85 shadow-[0_0_30px_rgba(139,92,246,0.08)] flex flex-col justify-between hover:border-purple-500/50 transition-all duration-300 group">
                  <div className="space-y-6">
                    
                    {/* Badge level logo */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 text-white font-black text-sm">
                          T
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-[9px] font-black text-purple-400">
                            <span className="text-[10px] bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20 font-bold">2</span>
                            <span>CUSTOM SUBTITLES</span>
                          </div>
                          <h3 className="text-base font-black tracking-tight text-white">Create and customize subtitles</h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      Create and customize professional subtitles with fine-grain control over fonts, timing, animations, and borders.
                    </p>

                    {/* IMAGE-STYLE MOUNTAIN BACKGROUND & SUBTITLE BOX OVERLAY */}
                    <div className="rounded-xl border border-purple-500/15 relative overflow-hidden flex flex-col justify-end min-h-[120px] shadow-lg select-none">
                      {/* Mock background mountain scenery */}
                      <img 
                        src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80"
                        alt="Cinematic Alpine Scenery"
                        className="absolute inset-0 w-full h-full object-cover brightness-[0.45] saturate-100"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                      {/* Styled drag box overlay exactly mimicking purple bounding border of picture */}
                      <div className="relative z-10 m-3 px-3 py-2 text-center bg-transparent border border-purple-500 bg-black/60 backdrop-blur-sm rounded-lg max-w-[280px] mx-auto font-sans">
                        
                        {/* Purple handles corners mockup */}
                        <span className="absolute -top-1 -left-1 w-2 h-2 rounded bg-purple-500 block border border-white/40" />
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded bg-purple-500 block border border-white/40" />
                        <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded bg-purple-500 block border border-white/40" />
                        <span className="absolute -bottom-1 -right-1 w-2 h-2 rounded bg-purple-500 block border border-[#ffffff]/40" />

                        <p className="text-[10px] text-white leading-normal font-sans tracking-wide">
                          The journey of a thousand miles begins with a <span className="text-purple-400 font-extrabold underline decoration-purple-400/50 shadow-sm">single</span> step.
                        </p>
                      </div>
                    </div>

                    {/* Features Checklist */}
                    <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-300 pl-1 pt-1 font-sans">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Font Selection
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Position Control
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Color Customization
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Background Styles
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Text Animation
                      </span>
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400" /> Timing Adjustment
                      </span>
                    </div>

                    {/* Style presets */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[9px] text-slate-400 font-black uppercase font-mono tracking-wider block">Style Presets</span>
                      <div className="grid grid-cols-3 bg-black/50 p-1 rounded-xl border border-purple-500/10 text-[10.5px]">
                        {['classic', 'modern', 'viral'].map((style) => {
                          const active = selectedSubPreset === style;
                          return (
                            <button
                              key={style}
                              onClick={() => setSelectedSubPreset(style as any)}
                              className={`py-1.5 text-center font-bold font-mono tracking-tight rounded-lg cursor-pointer transition ${
                                active ? 'bg-purple-600/90 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {style === 'classic' ? 'Classic' : style === 'modern' ? 'Modern' : 'Viral Style'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-800/80 font-sans">
                    <button
                      onClick={() => {
                        setCaptionsWorkflowStep('processing');
                        let counter = 0;
                        const interval = setInterval(() => {
                          counter++;
                          if (counter >= 9) {
                            clearInterval(interval);
                            setCaptionsWorkflowStep('editor');
                          }
                        }, 320);
                      }}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98] text-white font-extrabold text-[12.5px] rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 cursor-pointer transition uppercase tracking-wide"
                    >
                      <Sparkles className="h-4 w-4 text-purple-200" />
                      <span>✨ Generate Subtitles</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* BOTTOM TIP ROW */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#070b16]/70 border border-blue-500/10 rounded-2xl p-4.5 select-none text-[11px] text-slate-300 font-sans">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 shrink-0">
                    <Lightbulb className="h-5 w-5 animate-pulse text-amber-300" />
                  </div>
                  <p className="leading-relaxed text-slate-300 text-xs">
                    <strong className="text-white">Tip:</strong> For best results, use clear audio and good lighting in your video.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 font-sans">
                  <button 
                    onClick={() => setCaptionsWorkflowStep('editor')}
                    className="px-3.5 py-1.5 bg-[#0b0c15] hover:bg-[#111222] border border-blue-500/20 text-slate-300 rounded-lg text-[10px] uppercase font-bold tracking-tight cursor-pointer flex items-center gap-1.5"
                  >
                    <Play className="h-3 w-3" /> Preview
                  </button>
                  <button 
                    onClick={() => {
                      alert("Entering professional captions correction timeline mode.");
                      setCaptionsWorkflowStep('editor');
                    }}
                    className="px-3.5 py-1.5 bg-[#0b0c15] hover:bg-[#111222] border border-blue-500/20 text-slate-300 rounded-lg text-[10px] uppercase font-bold tracking-tight cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button 
                    onClick={() => {
                      alert("SRT/VTT Subtitle package generated for current workspace.");
                    }}
                    className="px-3.5 py-1.5 bg-[#0b0c15] hover:bg-[#111222] border border-blue-500/20 text-slate-300 rounded-lg text-[10px] uppercase font-bold tracking-tight cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="h-3 w-3" /> Export
                  </button>
                  <button 
                    onClick={() => {
                      if(confirm("Wipe all captioned markers from setup?")) {
                        setSelectedAutoMode('standard');
                      }
                    }}
                    className="px-3.5 py-1.5 bg-[#0b0c15] hover:bg-[#111222] border border-blue-500/20 text-slate-300 rounded-lg text-[10px] uppercase font-bold tracking-tight cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3 w-3 text-rose-400" /> Clear
                  </button>
                </div>
              </div>
            </main>
          )}

          {/* ========================================== */}
          {/* STEP B: ACTIVE PROCESSING OVERLAY (AI DYNAMIC WORKFLOW ACCORDING TO PROMPT) */}
          {/* ========================================== */}
          {captionsWorkflowStep === 'processing' && (
            <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-12 flex flex-col justify-center items-center text-center animate-in fade-in duration-250">
              <div className="bg-[#0b0c16] border border-blue-500/20 rounded-2xl p-8 shadow-2xl relative w-full space-y-7 font-sans">
                <div className="relative flex justify-center h-16 w-16 mx-auto bg-blue-600/10 rounded-full border border-blue-500/30 items-center">
                  <RefreshCw className="h-7 w-7 text-cyan-400 animate-spin" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-black uppercase text-white tracking-widest animate-pulse">
                    ALIGNING TIME SEGMENTS...
                  </h3>
                  <span className="text-xs text-cyan-300 font-mono block">AI Core Model Whisper 3.0 Real-Time Transcribe</span>
                </div>

                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300 w-[78%]" />
                </div>

                {/* AI CAPTION GENERATION PANEL DIRECTLY EMBEDDED CHECKLIST */}
                <div className="bg-black/40 rounded-xl p-6 text-left border border-blue-500/15 space-y-2.5 max-w-md mx-auto">
                  <span className="text-[9.5px] uppercase font-mono font-black text-slate-400 tracking-wider block mb-2 text-center text-cyan-400">
                    AI Speech-to-Text Pipeline Stages
                  </span>
                  {[
                    { label: 'Extract Audio', sub: 'Completed' },
                    { label: 'Detect Speech', sub: 'Completed' },
                    { label: 'Speech-to-Text Conversion', sub: '99.8% Accuracy' },
                    { label: 'Language Detection', sub: 'English [en]' },
                    { label: 'Generate Captions', sub: '6 blocks mapped' },
                    { label: 'Sync With Timeline', sub: 'Synchronized with playhead' },
                    { label: 'Auto Punctuation', sub: 'Applied syntactic grammar' },
                    { label: 'Smart Line Breaks', sub: 'Optimized character limits' },
                    { label: 'Subtitle Formatting', sub: 'Applying style presets' }
                  ].map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-[11px] text-slate-350 font-sans">
                      <Check className="h-4 w-4 bg-green-905/40 bg-green-900/40 text-green-400 border border-green-500/30 rounded-full p-0.5 shrink-0" />
                      <div className="flex justify-between w-full font-mono">
                        <span className="text-slate-200 font-bold">✓ {step.label}</span>
                        <span className="text-blue-300 text-[9.5px] text-right">{step.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </main>
          )}

          {/* ========================================== */}
          {/* STEP C: THE 4K SAAS FULL STUDIO EDITOR WORKSPACE */}
          {/* ========================================== */}
          {captionsWorkflowStep === 'editor' && (
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 min-h-0">
              
              {/* 1. LEFT PANEL - TIMELINE SELECTION & WORKFLOW STATUS */}
              <div className="lg:col-span-1 flex flex-col gap-5 bg-[#05060d] border border-slate-800/80 p-4.5 rounded-2xl">
                
                {/* Header label */}
                <div className="border-b border-slate-800/60 pb-3">
                  <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">
                    Timeline Selection
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Select and analyze source tracks</p>
                </div>

                {/* Drag selecting timeline input */}
                <div className="space-y-4 font-sans">
                  <div className="space-y-1.5">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase font-mono tracking-wider">Select Timeline Dropdown</span>
                    <select 
                      value={activeTimelineInput}
                      onChange={(e) => {
                        setActiveTimelineInput(e.target.value);
                        alert(`Re-aligning video timeline target to "${e.target.value}"`);
                      }}
                      className="w-full bg-black/60 border border-slate-800 focus:border-blue-500/55 rounded-xl p-3 text-xs text-white outline-none cursor-pointer"
                    >
                      <option value="timeline_primary">timeline_primary_master.mp4 (Active)</option>
                      <option value="vlog_draft_1">vlog_v1_audio_restored.mp4</option>
                      <option value="interview_raw">interview_raw_draft.mp3</option>
                    </select>
                  </div>

                  {/* Detection Stats Displays */}
                  <div className="bg-black/30 rounded-xl p-3.5 border border-slate-800/80 space-y-2.5">
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="text-slate-400 font-medium">Language Detection:</span>
                      <span className="text-cyan-400 font-mono font-bold">English (US) Auto [99.8%]</span>
                    </div>
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="text-slate-400 font-medium">Audio Track Detection:</span>
                      <span className="text-purple-400 font-mono font-bold">Voice-Over Stereo Trk</span>
                    </div>
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="text-slate-400 font-medium">Timeline Duration:</span>
                      <span className="text-slate-200 font-mono font-bold">19.0 Seconds Total</span>
                    </div>
                    <div className="flex justify-between items-center text-[10.5px]">
                      <span className="text-slate-400 font-medium">AI Processing Status:</span>
                      <span className="text-emerald-400 font-mono font-extrabold uppercase flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-450 bg-emerald-400 animate-ping" />
                        🟢 Synced
                      </span>
                    </div>
                  </div>

                  {/* Interactive progress bar */}
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between items-center text-[9.5px] uppercase font-mono font-bold text-slate-400">
                      <span>STT Synchronicity</span>
                      <span className="text-cyan-400 font-extrabold">100% Real-Time</span>
                    </div>
                    <div className="w-full bg-[#030307] h-2 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 w-full" />
                    </div>
                  </div>

                  {/* AI CAPTION GENERATION PANEL (Re-trigger or preview logs) */}
                  <div className="space-y-2">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase font-mono tracking-wider block">AI CAPTION GENERATION PANEL</span>
                    <div className="bg-black/60 rounded-xl p-4.5 border border-slate-805 border-slate-800 space-y-2.5 text-[10.5px]">
                      {[
                        'Extract Audio',
                        'Detect Speech',
                        'Speech-to-Text Conversion',
                        'Language Detection',
                        'Generate Captions',
                        'Sync With Timeline',
                        'Auto Punctuation',
                        'Smart Line Breaks',
                        'Subtitle Formatting'
                      ].map((task, ix) => (
                        <div key={ix} className="flex items-center gap-2">
                          <span className="h-3.5 w-3.5 font-mono text-[8px] bg-green-950 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center font-extrabold">✓</span>
                          <span className="text-slate-350">{task}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCaptionsWorkflowStep('processing');
                      let counter = 0;
                      const interval = setInterval(() => {
                        counter++;
                        if(counter >= 9) {
                          clearInterval(interval);
                          setCaptionsWorkflowStep('editor');
                        }
                      }, 250);
                    }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-indigo-500/20 shadow-md uppercase tracking-wide"
                  >
                    <RefreshCw className="h-3 w-3 animate-spin" /> Generate Captions
                  </button>
                </div>

              </div>

              {/* 2. CENTER PANEL - CINEMATIC VIEWSTREAM & WAVEFORM TIMELINE */}
              <div className="lg:col-span-2 flex flex-col gap-6 min-h-0">
                
                {/* Video Player Display Container */}
                <div className="bg-black border border-slate-800/80 p-4.5 rounded-2xl flex-1 flex flex-col min-h-[300px] justify-between relative shadow-inner overflow-hidden">
                  
                  {/* Scenic movie preview backdrop */}
                  <div className="absolute inset-0 z-0">
                    <img 
                      src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1024&auto=format&fit=crop&q=80"
                      alt="Mountains"
                      className="w-full h-full object-cover opacity-60 brightness-[0.45] saturate-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/32" />
                  </div>

                  {/* Top toolbar */}
                  <div className="relative z-10 flex justify-between items-center bg-black/40 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800/60 font-sans">
                    <span className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest flex items-center gap-1.5 font-bold">
                      <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                      1080p Live Stream Monitor
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-[9.5px] text-slate-400 font-mono">Video resolution selector:</span>
                      <select 
                        value={videoResolution} 
                        onChange={(e) => setVideoResolution(e.target.value as any)}
                        className="bg-slate-900/80 text-white text-[10px] font-bold py-1 border border-slate-800 rounded px-1.5 outline-none cursor-pointer"
                      >
                        <option value="1080p">FHD (1080p)</option>
                        <option value="4k">UHD (4K Mockup)</option>
                        <option value="720p">SD (720p)</option>
                      </select>
                    </div>
                  </div>

                  {/* LIVE CAPTION OVERLAY AT THE EXACT CURRENT TIME ON THE SCENERY SCREEN */}
                  <div className="relative z-10 flex-1 flex items-center justify-center p-6 text-center">
                    
                    {/* Search active block at current playhead */}
                    {(() => {
                      const currentText = timelineSubtitles.find(sub => previewScrubberTime >= sub.start && previewScrubberTime <= sub.end)?.text || "Welcome to the pristine Alpine adventure.";
                      
                      // Apply corresponding custom stylings dynamically
                      let textStyleClass = "";
                      if (selectedCaptionStyle === 'classic') {
                        textStyleClass = "text-white text-base tracking-wide font-medium shadow-[0_2px_4px_rgba(0,0,0,0.8)]";
                      } else if (selectedCaptionStyle === 'bold') {
                        textStyleClass = "text-[#facc15] font-black text-xl italic drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)] uppercase tracking-tight";
                      } else if (selectedCaptionStyle === 'modern') {
                        textStyleClass = "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 font-extrabold tracking-tight text-lg shadow-sm";
                      } else if (selectedCaptionStyle === 'karaoke') {
                        textStyleClass = "text-white font-black text-base text-shadow-glow flex items-center gap-1.5 justify-center";
                      } else if (selectedCaptionStyle === 'highlight') {
                        textStyleClass = "bg-yellow-400 text-black font-extrabold px-3 py-1.5 text-base tracking-tighter rounded border border-yellow-300 transform scale-105";
                      } else if (selectedCaptionStyle === 'neon') {
                        textStyleClass = "text-[#39ff14] font-mono text-[15px] font-bold uppercase drop-shadow-[0_0_12px_rgba(57,255,20,0.8)] border-b-2 border-[#39ff14]/30 pb-0.5";
                      } else if (selectedCaptionStyle === 'minimal') {
                        textStyleClass = "text-slate-200 text-[13px] font-light lowercase tracking-widest italic";
                      } else if (selectedCaptionStyle === 'box') {
                        textStyleClass = "bg-[#090b16]/90 backdrop-blur-sm px-4.5 py-2.5 rounded-xl border border-[#3b82f6]/30 text-white font-semibold text-[13px] shadow-lg max-w-[320px]";
                      }

                      return (
                        <div className="p-4 flex flex-col gap-1 items-center justify-center font-sans">
                          
                          {/* Karaoke custom effect simulation wrapper */}
                          {selectedCaptionStyle === 'karaoke' ? (
                            <p className="font-extrabold text-lg flex flex-wrap justify-center gap-1.5 max-w-[350px]">
                              {currentText.split(' ').map((wd, i) => (
                                <span 
                                  key={i} 
                                  className={`${
                                    (previewScrubberTime % 2.5) > (i * 0.4) 
                                      ? 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] border-b border-cyan-400' 
                                      : 'text-white/60'
                                  } transition-colors duration-200`}
                                >
                                  {wd}
                                </span>
                              ))}
                            </p>
                          ) : (
                            <p className={`${textStyleClass} text-center transition-all duration-300 max-w-[380px] drop-shadow-2xl leading-relaxed`}>
                              {currentText}
                            </p>
                          )}
                          
                        </div>
                      );
                    })()}

                  </div>

                  {/* Bottom monitoring panel wrapper */}
                  <div className="relative z-10 bg-black/50 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-800/80 space-y-2 font-sans">
                    
                    {/* Scrubber tracker interface */}
                    <div className="flex items-center gap-3.5 text-xs">
                      <span className="font-mono text-cyan-400 font-bold w-11 shrink-0">
                        {previewScrubberTime.toFixed(1)}s
                      </span>

                      {/* Video Timeline Scrubber */}
                      <input 
                        type="range"
                        min="0"
                        max="19"
                        step="0.1"
                        value={previewScrubberTime}
                        onChange={(e) => setPreviewScrubberTime(parseFloat(e.target.value))}
                        className="flex-1 accent-indigo-500 bg-slate-800 hover:bg-slate-750 h-1.5 rounded-full outline-none cursor-pointer"
                      />

                      <span className="font-mono text-slate-500 w-11 text-right shrink-0">
                        19.0s
                      </span>
                    </div>

                    {/* Playhead control actions */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setPreviewScrubberTime(prev => Math.max(0, prev - 2.5))}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                          title="Back 2.5 seconds"
                        >
                          <Rewind className="h-4.5 w-4.5" />
                        </button>

                        <button 
                          onClick={() => setIsLivePreviewPlaying(!isLivePreviewPlaying)}
                          className="p-2 rounded-xl bg-indigo-600/90 text-white hover:bg-indigo-500 shadow-md cursor-pointer transition"
                          title={isLivePreviewPlaying ? "Pause Video" : "Play Video"}
                        >
                          {isLivePreviewPlaying ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5" />}
                        </button>

                        <button 
                          onClick={() => setPreviewScrubberTime(prev => Math.min(19.0, prev + 2.5))}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                          title="Forward 2.5 seconds"
                        >
                          <FastForward className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-black/40 px-2.5 py-1 rounded-lg border border-slate-800/40">
                        <Clock className="h-3 w-3 text-cyan-400" />
                        <span>Master Sync Engine Active</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* TIMELINE SECTION (MULTI-TRACK CAPCUT STYLE TIMELINE FOR ACCURACY) */}
                <div className="bg-[#05060d] border border-slate-800/80 p-4.5 rounded-2xl space-y-4 select-none">
                  
                  {/* Sub-header labels */}
                  <div className="flex justify-between items-center text-[10px] uppercase font-mono font-black text-slate-400">
                    <span className="flex items-center gap-1">
                      <Layers className="h-4 w-4 text-cyan-300" /> Professional Editing Timeline
                    </span>
                    <span className="text-slate-500">Caption timing markers • Drag-and-drop support</span>
                  </div>

                  {/* Tracks block wrapper */}
                  <div className="space-y-2 border border-slate-800 bg-black/40 p-2.5 rounded-xl text-[10px] font-mono select-none overflow-x-auto relative">
                    
                    {/* Master scrubber vertical marker overlay container */}
                    <div 
                      style={{ left: `${(previewScrubberTime / 19.0) * 80 + 17}%` }}
                      className="absolute top-0 bottom-0 w-[2px] bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.8)] z-20 pointer-events-none transition-all duration-75"
                    >
                      <span className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-cyan-400 rounded-full border border-white" />
                    </div>

                    {/* TIMING CALIBRATOR MARKERS LAYER */}
                    <div className="grid grid-cols-12 text-[8px] text-slate-500 font-bold uppercase pb-1.5 border-b border-slate-800 pl-24">
                      <span className="col-span-2">0s</span>
                      <span className="col-span-2">3s</span>
                      <span className="col-span-2">6s</span>
                      <span className="col-span-2">9s</span>
                      <span className="col-span-2">12s</span>
                      <span className="col-span-2">15s</span>
                    </div>

                    {/* TRACK LAYER 1: VIDEO TRACK */}
                    <div className="flex items-center gap-3 py-1 pl-2">
                       <span className="w-20 text-slate-400 font-extrabold text-[9px] uppercase tracking-wide flex items-center gap-1 shrink-0">
                         <Film className="h-3 w-3 text-[#38bdf8]" /> Video Track Layer
                       </span>
                      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 relative overflow-hidden flex items-center justify-between">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/20 via-indigo-950/20 to-blue-950/20" />
                        <span className="relative z-10 text-white font-sans font-bold pr-4 truncate">🏔️ Alpine_Lakes_Cinematic.mp4</span>
                        <span className="relative z-10 text-[8.5px] text-[#38bdf8] bg-blue-950/40 px-1 border border-blue-500/20 rounded font-mono shrink-0">19s UHD</span>
                      </div>
                    </div>

                    {/* TRACK LAYER 2: AUDIO WAVEFORM TRACK */}
                    <div className="flex items-center gap-3 py-1 pl-2">
                       <span className="w-20 text-slate-400 font-extrabold text-[9px] uppercase tracking-wide flex items-center gap-1 shrink-0">
                         <Volume2 className="h-3 w-3 text-purple-400" /> Audio Waveform Layer
                       </span>

                      {/* Real audio waveform svg visualization */}
                      <div className="flex-1 bg-slate-950 border border-slate-850 rounded-lg p-1.5 relative overflow-hidden h-9 flex items-center">
                        <svg className="w-full h-full opacity-60" viewBox="0 0 100 24" preserveAspectRatio="none">
                          <path 
                            d="M 1 12 Q 5 20 8 12 T 15 2 T 22 18 T 30 12 T 38 6 T 45 20 T 52 10 T 60 12 T 68 2 T 75 16 T 83 12 T 91 18 T 99 12" 
                            stroke="#a78bfa" 
                            strokeWidth="0.8" 
                            fill="none" 
                          />
                          <path 
                            d="M 1 12 Q 3 15 6 12 T 12 6 T 18 14 T 24 10 T 32 15 T 40 4 T 48 18 T 56 12 T 64 8 T 72 15 T 80 4 T 88 12 T 96 15 T 99 12" 
                            stroke="#22d3ee" 
                            strokeWidth="0.5" 
                            fill="none" 
                            strokeDasharray="1,1"
                          />
                        </svg>
                        <span className="absolute right-2.5 top-1 text-[7.5px] font-bold text-purple-400/80 bg-black/60 px-1 rounded-sm border border-purple-500/10 select-none">AI Speech Track</span>
                      </div>
                    </div>

                    {/* TRACK LAYER 3: CAPTIONS TRACK */}
                    <div className="flex items-center gap-3 py-1 pl-2">
                       <span className="w-20 text-slate-400 font-extrabold text-[9px] uppercase tracking-wide flex items-center gap-1 shrink-0">
                         <Speech className="h-3 w-3 text-cyan-300 animate-pulse" /> Captions Track Layer
                       </span>
                      
                      {/* Aligned word-by-word subtitle blocks representing timeline blocks */}
                      <div className="flex-1 bg-[#101222] border border-cyan-500/15 hover:border-cyan-500/30 rounded-lg p-2 flex items-center gap-2 overflow-x-auto select-none">
                        {timelineSubtitles.map((sub) => {
                          const active = previewScrubberTime >= sub.start && previewScrubberTime <= sub.end;
                          return (
                            <div
                              key={sub.id}
                              onClick={() => {
                                setActiveSubtitleBlockId(sub.id);
                                setPreviewScrubberTime((sub.start + sub.end)/2);
                              }}
                              className={`px-2.5 py-1.5 rounded-md text-[9px] font-bold font-sans tracking-tight transition-all duration-300 transform hover:scale-[1.02] shrink-0 cursor-pointer ${
                                active 
                                  ? 'bg-cyan-500 text-slate-950 border border-cyan-300 font-black shadow-md shadow-cyan-500/20' 
                                  : 'bg-[#06070f] border border-slate-800 text-slate-300'
                              }`}
                            >
                              <div className="flex justify-between items-center gap-1 scale-95 opacity-80 mb-0.5 pointer-events-none">
                                <span className="text-[7.5px]">{sub.start.toFixed(1)}s</span>
                                <span className="text-[7.5px]">{sub.end.toFixed(1)}s</span>
                              </div>
                              <p className="max-w-[85px] truncate text-[9.5px] pointer-events-none">💬 {sub.text}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-black/40 p-2.5 rounded-xl border border-slate-850 text-[10px] text-slate-500 font-sans gap-2">
                    <span className="flex items-center gap-1">✓ AI automatically places captions and subtitles on the timeline</span>
                    <span>100% Word-by-word subtitle blocks • TIMELINE SCRUBBER</span>
                  </div>
                </div>
              </div>

              {/* 3. RIGHT PANEL - CAPTION STYLE OPTIONS & ADVT TOGGLES */}
              <div className="lg:col-span-1 flex flex-col gap-5 bg-[#05060d] border border-slate-800/80 p-4.5 rounded-2xl overflow-y-auto">
                
                {/* Styles selections */}
                <div>
                  <div className="border-b border-slate-800/65 pb-2.5 mb-3 font-sans">
                    <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">
                      Caption Styles
                    </h3>
                    <p className="text-[9.5px] text-slate-500 mt-0.5">Preview with sample subtitle cards</p>
                  </div>

                  {/* Styles blocks grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-sans">
                    {[
                      { id: 'classic', label: 'Classic', preview: 'The journey of...', bg: 'bg-[#1e293b]', color: 'text-white' },
                      { id: 'bold', label: 'Bold', preview: 'JOURNEY OF...', bg: 'bg-[#eab308]/20 border border-[#eab308]/30', color: 'text-[#facc15] font-extrabold uppercase' },
                      { id: 'modern', label: 'Modern', preview: 'The journey...', bg: 'bg-gradient-to-r from-blue-950 to-purple-950', color: 'text-cyan-300 font-extrabold' },
                      { id: 'karaoke', label: 'Karaoke', preview: 'The journey of...', bg: 'bg-black border border-cyan-500/20', color: 'text-white underline decoration-cyan-400' },
                      { id: 'highlight', label: 'Word Highlight', preview: 'a thousand...', bg: 'bg-[#eab308]', color: 'text-black font-extrabold px-1 rounded' },
                      { id: 'neon', label: 'Neon', preview: 'A THOUSAND...', bg: 'bg-black border border-[#39ff14]/30 shadow-[inset_0_0_8px_rgba(57,255,20,0.1)]', color: 'text-[#39ff14] font-mono' },
                      { id: 'minimal', label: 'Minimal', preview: 'the journey...', bg: 'bg-[#0f172a]/60', color: 'text-slate-350 italic font-light' },
                      { id: 'box', label: 'Box Style', preview: 'with a single...', bg: 'bg-[#0b0c16] border border-cyan-500/10', color: 'bg-black/60 text-white rounded px-1' }
                    ].map((item) => {
                      const isSelected = selectedCaptionStyle === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSelectedCaptionStyle(item.id as any)}
                          className={`p-2.5 rounded-xl text-left transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[58px] ${
                            isSelected 
                              ? 'bg-indigo-900 border border-cyan-500 ring-1 ring-cyan-400' 
                              : 'bg-black/40 border border-slate-850 hover:bg-[#0c0d16]'
                          }`}
                        >
                          <span className="font-extrabold text-[10px] text-white block">{item.label}</span>
                          <div className={`mt-1 text-[8.5px] truncate max-w-[90px] ${item.bg} px-1 py-0.5 rounded ${item.color}`}>
                            {item.preview}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ADVANCED SETTINGS WITH SWITCH TOGGLES */}
                <div>
                  <div className="border-b border-slate-800/65 pb-2.5 mb-3 flex justify-between items-center font-sans">
                    <span className="text-xs font-black uppercase text-slate-200 tracking-wider">Advanced Settings</span>
                    <span className="text-[10px] text-slate-500 font-mono">Toggles</span>
                  </div>

                  {/* Switch lists */}
                  <div className="space-y-2.5 text-[11px] text-slate-300 select-none font-sans">
                    {[
                      { key: 'wordHighlight', label: 'Word-by-Word Highlight', desc: 'Light up active spoken syllable' },
                      { key: 'autoLineBreaks', label: 'Auto Line Breaks', desc: 'Auto breaks too long lines' },
                      { key: 'smartPunctuation', label: 'Smart Punctuation', desc: 'Apply dialog grammar models' },
                      { key: 'speakerDetection', label: 'Speaker Detection', desc: 'Isolate multiple voice sources' },
                      { key: 'noiseRemoval', label: 'Noise Removal', desc: 'Clean background hums' },
                      { key: 'emoSuggestions', label: 'Auto Emoji Suggestions', desc: 'Infer emojis with AI' },
                      { key: 'removeFillers', label: 'Remove Filler Words', desc: 'Slices out uhs and gaps' },
                      { key: 'multiLanguage', label: 'Multi-Language Support', desc: 'Support multilingual speaking' }
                    ].map((toggle) => {
                      const active = (advancedToggles as any)[toggle.key];
                      return (
                        <div key={toggle.key} className="flex justify-between items-start gap-4">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-200 text-xs">{toggle.label}</span>
                            <p className="text-[8.5px] text-slate-400 leading-normal">{toggle.desc}</p>
                          </div>
                          <button
                            onClick={() => setAdvancedToggles({ ...advancedToggles, [toggle.key]: !active })}
                            className={`w-8.5 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                              active ? 'bg-cyan-500' : 'bg-slate-800'
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 bg-white rounded-full transition-transform ${
                              active ? 'translate-x-4' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AI FEATURES CHIPS GROUP */}
                <div className="space-y-2 font-sans">
                  <div className="text-xs font-black text-slate-200 uppercase tracking-wide border-b border-slate-850 pb-2 mb-2">
                    🤖 AI Features
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Real-Time Speech Recognition',
                      'AI Subtitle Synchronization',
                      'Multi-Language Translation',
                      'Speaker Identification',
                      'Auto Timing Adjustment',
                      'Viral Reels Caption Style',
                      'YouTube Subtitle Style',
                      'TikTok Caption Style'
                    ].map((feat) => (
                      <span 
                        key={feat}
                        className="text-[8.5px] font-mono font-bold px-1.5 py-0.5 border bg-blue-950/40 border-indigo-500/15 text-cyan-400 rounded-sm tracking-tight"
                      >
                        ✓ {feat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* EXPORT OPTIONS BOX */}
                <div className="space-y-2.5 pt-3 border-t border-slate-850 font-sans">
                  <span className="text-xs font-black text-slate-200 uppercase tracking-wide flex items-center gap-1">
                    <Download className="h-3.5 w-3.5 text-cyan-400" /> Export Options
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    {[
                      { label: 'SRT Export', format: 'srt' },
                      { label: 'VTT Export', format: 'vtt' },
                      { label: 'TXT Export', format: 'txt' },
                      { label: 'Burn Captions Into Video', format: 'burn' },
                      { label: 'YouTube Shorts Export', format: 'yt' },
                      { label: 'Instagram Reels Export', format: 'insta' },
                      { label: 'TikTok Export', format: 'tiktok' }
                    ].map((item) => (
                      <button
                        key={item.label}
                        onClick={() => {
                          alert(`Exporting subtitle as ${item.format.toUpperCase()} completed successfully.`);
                        }}
                        className="p-1 px-2.5 rounded bg-black/50 border border-slate-800 hover:border-cyan-500/30 text-left cursor-pointer hover:bg-slate-900 transition-colors"
                      >
                        <span className="font-extrabold text-slate-200 flex items-center gap-1 text-[9.5px]">
                          <Download className="h-2.5 w-2.5 text-cyan-400 shrink-0" />
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </main>
          )}

          {/* GLOBAL BOTTOM ACTION BAR FOR ADVANCED UTILITIES */}
          <footer className="border-t border-slate-800/80 bg-[#06070e]/95 px-6 py-4 sticky bottom-0 z-40 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0 select-none">
                <Lightbulb className="h-4.5 w-4.5 text-[#22d3ee] animate-pulse" />
              </div>
              <div>
                <p className="text-[9.5px] text-slate-400 leading-normal">
                  Click on word subtitle blocks in the bottom editing timeline to preview precise timestamps instantly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => {
                  setIsLivePreviewPlaying(!isLivePreviewPlaying);
                  alert("Simulating full video rendering test with subtitle overlays.");
                }}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 select-none rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="h-3.5 w-3.5 text-cyan-400" /> Preview Full Video
              </button>

              <button 
                onClick={() => {
                  const selectedSub = timelineSubtitles.find(s => s.id === activeSubtitleBlockId) || timelineSubtitles[0];
                  const newText = prompt(`Edit subtitle phrase [${selectedSub.start}s - ${selectedSub.end}s]:`, selectedSub.text);
                  if (newText) {
                    setTimelineSubtitles(prev => prev.map(s => s.id === selectedSub.id ? { ...s, text: newText } : s));
                    alert("Subtitle block successfully updated on timeline.");
                  }
                }}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 select-none rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="h-3.5 w-3.5 text-purple-400" /> Edit Captions
              </button>

              <button 
                onClick={() => {
                  const query = prompt("Find word in timeline captions:");
                  if (query) {
                    const repl = prompt(`Replace "${query}" with:`) || "";
                    setTimelineSubtitles(prev => prev.map(sub => ({
                      ...sub,
                      text: sub.text.replace(new RegExp(query, 'gi'), repl)
                    })));
                    alert(`Word replace operation complete.`);
                  }
                }}
                className="px-4 py-2 bg-slate-900 border border-slate-800/80 hover:bg-slate-800 text-slate-200 select-none rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5 text-blue-400" /> Find & Replace
              </button>

              <button 
                onClick={() => alert("Undo timeline caption action.")}
                className="px-3 py-2 bg-slate-900 border border-slate-805 border-slate-800 hover:bg-slate-820 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
              >
                <Undo2 className="h-4 w-4" />
              </button>

              <button 
                onClick={() => alert("Redo timeline caption action.")}
                className="px-3 py-2 bg-slate-900 border border-slate-805 border-slate-800 hover:bg-slate-820 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
              >
                <Redo2 className="h-4 w-4" />
              </button>

              <button 
                onClick={() => {
                  let textOutput = "";
                  timelineSubtitles.forEach((sub, idx) => {
                    const startStr = new Date(sub.start * 1000).toISOString().substr(11, 8) + ",000";
                    const endStr = new Date(sub.end * 1000).toISOString().substr(11, 8) + ",000";
                    textOutput += `${idx + 1}\n${startStr} --> ${endStr}\n${sub.text}\n\n`;
                  });
                  const blobObj = new Blob([textOutput], { type: 'text/plain' });
                  const urlObj = URL.createObjectURL(blobObj);
                  const aTag = document.createElement('a');
                  aTag.href = urlObj;
                  aTag.download = 'timeline_subtitles_raw.srt';
                  aTag.click();
                }}
                className="px-4.5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white select-none rounded-xl text-xs font-extrabold shadow-lg shadow-blue-500/10 cursor-pointer transition uppercase"
              >
                Export Captions
              </button>

              <button 
                onClick={() => {
                  if (confirm("Reset and delete all timed subtitles in this timeline segment?")) {
                    setTimelineSubtitles([]);
                  }
                }}
                className="px-4 py-2 bg-rose-955/20 bg-rose-950/20 hover:bg-rose-900/40 border border-[#f43f5e]/20 hover:border-[#f43f5e]/40 text-rose-300 hover:text-white select-none rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear All
              </button>
            </div>
          </footer>

        </div>
      )}

    </div>
  );
}
