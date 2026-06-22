import React, { useState, useEffect } from 'react';
import { X, Play, FileVideo, Download, Sparkles, CheckCircle2, Clock } from 'lucide-react';
import { ExportConfig } from '../types';

interface ExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onStartExport?: (config: ExportConfig) => void;
  timelineDuration: number;
}

export default function ExportDrawer({ isOpen, onClose, onStartExport, timelineDuration }: ExportDrawerProps) {
  const [config, setConfig] = useState<ExportConfig>({
    format: 'mp4',
    resolution: '1080p',
    frameRate: 30,
    quality: 'high',
    exportAudio: true,
    exportCaptions: true,
    hardwareAcceleration: true,
    fileName: 'My Project'
  });

  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [isRenderComplete, setIsRenderComplete] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRendering && renderProgress < 100) {
      timer = setTimeout(() => {
        setRenderProgress(prev => Math.min(prev + Math.floor(Math.random() * 8) + 3, 100));
      }, 150);
    } else if (isRendering && renderProgress >= 100) {
      setIsRendering(false);
      setIsRenderComplete(true);
    }
    return () => clearTimeout(timer);
  }, [isRendering, renderProgress]);

  if (!isOpen) return null;

  // Estimates file size depending on duration, resolution, quality set
  const getEstimatedSize = () => {
    let baseMBPerSec = 0.5; // low 480p quality
    if (config.resolution === '720p') baseMBPerSec = 1.0;
    if (config.resolution === '1080p') baseMBPerSec = 2.2;
    if (config.resolution === '4K') baseMBPerSec = 6.5;

    if (config.quality === 'low') baseMBPerSec *= 0.6;
    if (config.quality === 'high') baseMBPerSec *= 1.4;

    const size = Math.max(1.2, parseFloat((timelineDuration * baseMBPerSec).toFixed(1)));
    return `~${size} MB`;
  };

  const getEstimatedTime = () => {
    // 1 real second per 2 timeline seconds of high quality render
    if (isRendering) return "Rendering...";
    const seconds = Math.max(2, Math.round(timelineDuration * (config.resolution === '4K' ? 0.4 : 0.15)));
    return `~${seconds}s`;
  };

  const handleStartRender = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setIsRenderComplete(false);
    if (onStartExport) {
      onStartExport(config);
    }
  };

  const handleDownload = () => {
    // Create a dummy video blob as download payload
    const textBlob = new Blob([`Alpha Video Editor Rendered output: ${config.fileName}.${config.format} | ${config.resolution} ${config.frameRate}fps`], { type: 'video/mp4' });
    const url = URL.createObjectURL(textBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.fileName.replace(/\s+/g, '_')}_rendered.${config.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="absolute top-[64px] right-0 bottom-0 z-40 w-[380px] border-l border-purple-500/15 bg-slate-950/95 glass-panel text-slate-100 flex flex-col justify-between overflow-y-auto">
      
      {/* Drawer Header */}
      <div className="p-4 border-b border-purple-500/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileVideo className="h-5 w-5 text-purple-400 animate-pulse" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-white">Export Project</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white transition">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* RENDER IN PROGRESS STATE */}
      {(isRendering || isRenderComplete) ? (
        <div className="p-6 flex-1 flex flex-col justify-center items-center text-center space-y-6">
          {isRendering ? (
            <>
              <div className="relative flex items-center justify-center">
                <div className="absolute w-24 h-24 rounded-full border-4 border-purple-500/10 animate-ping" />
                <div className="w-20 h-20 rounded-full border-4 border-t-purple-500 border-r-indigo-500 border-b-slate-800 border-l-slate-800 animate-spin flex items-center justify-center">
                  <span className="text-xs font-mono font-black text-purple-300">{renderProgress}%</span>
                </div>
              </div>
              <div className="space-y-1.5 h-16">
                <div className="text-sm font-semibold text-white">Compilating Clips...</div>
                <div className="text-xs text-slate-400 px-4">Applying transforms, filters, timeline layers & subtitles.</div>
              </div>
              <div className="w-full bg-[#0d0e18] p-4 rounded-lg border border-purple-500/10 text-left font-mono text-[11px] text-purple-300 space-y-1 max-h-[160px] overflow-hidden">
                <div>[00:01] Initializing WebGL Canvas...</div>
                {renderProgress > 20 && <div>[00:04] Assembling video track layers...</div>}
                {renderProgress > 45 && <div>[00:08] Processing audio clip mixes...</div>}
                {renderProgress > 70 && <div>[00:11] Rendering high-fidelity AI captions...</div>}
                {renderProgress > 90 && <div>[00:14] Packaging container streams...</div>}
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center animate-bounce">
                <CheckCircle2 className="h-10 w-10 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <div className="text-base font-bold text-white">Render Successful!</div>
                <div className="text-xs text-slate-400">Your video is fully wrapped and ready to save.</div>
              </div>

              <div className="w-full p-4 rounded-lg bg-[#0d0e18] border border-emerald-500/10 text-left space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-slate-400">File Name:</span><span className="font-semibold text-slate-100">{config.fileName}.{config.format}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Resolution:</span><span className="text-slate-100">{config.resolution}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Duration:</span><span className="text-slate-100">{timelineDuration.toFixed(1)}s</span></div>
              </div>

              <button
                onClick={handleDownload}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-sm font-bold text-white rounded-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Download className="h-4 w-4" /> Save Video File
              </button>

              <button
                onClick={() => { setIsRenderComplete(false); setRenderProgress(0); }}
                className="text-xs text-purple-400 hover:underline pt-2 cursor-pointer"
              >
                Export again with other settings
              </button>
            </>
          )}
        </div>
      ) : (
        /* EDIT CONFIGURATIONS STATE */
        <div className="p-4 flex-1 space-y-5 text-xs text-left overflow-y-auto">
          
          {/* Format Selection Group */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Format</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['mp4', 'mov', 'webm', 'gif'] as const).map(fmt => (
                <button
                  key={fmt}
                  onClick={() => setConfig(prev => ({ ...prev, format: fmt }))}
                  className={`py-2 px-1 rounded border text-center uppercase font-mono font-bold transition cursor-pointer ${
                    config.format === fmt
                      ? 'border-purple-600 bg-purple-600/10 text-purple-300'
                      : 'border-slate-800 bg-[#06070b] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Resolutions selection */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Resolution</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: '480p', label: '480p', res: '854×480' },
                { id: '720p', label: '720p', res: '1280×720' },
                { id: '1080p', label: '1080p', res: '1920×1080', badge: 'HD' },
                { id: '4K', label: '4K', res: '3840×2160', badge: 'UHD' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setConfig(prev => ({ ...prev, resolution: item.id as any }))}
                  className={`p-2.5 rounded border text-left transition relative cursor-pointer ${
                    config.resolution === item.id
                      ? 'border-purple-600 bg-purple-600/10 text-slate-100'
                      : 'border-slate-800 bg-[#06070b] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.badge && (
                    <span className={`absolute top-1 right-1 text-[8px] font-bold px-1 rounded ${
                      item.badge === 'UHD' ? 'bg-amber-600/30 text-amber-300' : 'bg-purple-600/30 text-purple-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  <div className="font-bold text-slate-200">{item.label}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">{item.res}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Frame Rate */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Frame Rate</label>
            <select
              value={config.frameRate}
              onChange={(e) => setConfig(prev => ({ ...prev, frameRate: Number(e.target.value) as any }))}
              className="w-full bg-[#030307] border border-slate-800 text-slate-200 rounded p-2.5 outline-none focus:border-purple-500/50"
            >
              <option value={24}>24 fps (Cinema standard)</option>
              <option value={30}>30 fps (Web typical)</option>
              <option value={60}>60 fps (Fast action)</option>
            </select>
          </div>

          {/* Quality level selection */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quality</label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'low', label: 'Low', desc: 'Small file' },
                { id: 'medium', label: 'Medium', desc: 'Standard' },
                { id: 'high', label: 'High', desc: 'Better' },
                { id: 'custom', label: 'Custom', desc: 'Advanced' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setConfig(prev => ({ ...prev, quality: item.id as any }))}
                  className={`py-1.5 px-1 rounded border text-center transition cursor-pointer flex flex-col justify-between h-[52px] ${
                    config.quality === item.id
                      ? 'border-purple-600 bg-purple-600/10 text-purple-200'
                      : 'border-slate-800 bg-[#06070b] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-bold">{item.label}</span>
                  <span className="text-[9px] text-slate-500">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Export Toggles */}
          <div className="space-y-2.5 pt-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Export Settings</label>
            <div className="space-y-2 bg-[#06070a]/60 p-3 rounded-lg border border-slate-900">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={config.exportAudio}
                  onChange={(e) => setConfig(prev => ({ ...prev, exportAudio: e.target.checked }))}
                  className="accent-purple-500 rounded bg-[#030308]"
                />
                <span>Export audio tracks mix</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={config.exportCaptions}
                  onChange={(e) => setConfig(prev => ({ ...prev, exportCaptions: e.target.checked }))}
                  className="accent-purple-500 rounded bg-[#030308]"
                />
                <span>Export speech overlay captions</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={config.hardwareAcceleration}
                  onChange={(e) => setConfig(prev => ({ ...prev, hardwareAcceleration: e.target.checked }))}
                  className="accent-purple-500 rounded bg-[#030308]"
                />
                <span>Use hardware acceleration rendering</span>
              </label>
            </div>
          </div>

          {/* Name input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">File Name</label>
            <div className="relative">
              <input
                type="text"
                value={config.fileName}
                onChange={(e) => setConfig(prev => ({ ...prev, fileName: e.target.value }))}
                className="w-full bg-[#030307] border border-slate-800 text-slate-200 rounded p-2.5 pr-10 outline-none focus:border-purple-500/50"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-slate-500 text-[10px]">
                .{config.format}
              </span>
            </div>
          </div>

        </div>
      )}

      {/* FOOTER ACTIONS */}
      {(!isRendering && !isRenderComplete) && (
        <div className="p-4 border-t border-purple-500/10 bg-[#06070a] space-y-3">
          {/* Metadata estimations */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono px-1">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-purple-400" />
              <span>Estimated size: {getEstimatedSize()}</span>
            </div>
            <div>Time: {getEstimatedTime()}</div>
          </div>

          <button
            onClick={handleStartRender}
            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-xs font-bold text-white rounded-lg shadow-lg flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider transition"
          >
            <Sparkles className="h-4 w-4 text-purple-200 animate-spin-slow" /> Start Render Export
          </button>
        </div>
      )}

    </div>
  );
}
