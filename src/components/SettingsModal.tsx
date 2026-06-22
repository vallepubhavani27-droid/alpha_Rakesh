import React, { useState } from 'react';
import { X, Settings, Database, Sliders, Shield, Zap, Keyboard, HelpCircle, Palette, BellRing, Info, Video } from 'lucide-react';
import { ProjectSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ProjectSettings;
  onSaveSettings: (settings: ProjectSettings) => void;
}

const SETTINGS_SECTIONS = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'project', label: 'Project Settings', icon: Video },
  { id: 'ai', label: 'AI Features', icon: Zap },
  { id: 'performance', label: 'Performance', icon: Database },
  { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'autosave', label: 'Auto Save', icon: BellRing },
  { id: 'security', label: 'Security & Licensing', icon: Shield },
  { id: 'about', label: 'About Alpha', icon: Info },
];

export default function SettingsModal({ isOpen, onClose, settings, onSaveSettings }: SettingsModalProps) {
  const [activeSection, setActiveSection] = useState('general');
  const [localSettings, setLocalSettings] = useState<ProjectSettings>({ ...settings });

  if (!isOpen) return null;

  const handleToggle = (key: keyof ProjectSettings) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSelect = (key: keyof ProjectSettings, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApply = () => {
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="flex h-[520px] w-[880px] overflow-hidden rounded-xl border border-purple-500/20 bg-[#090a12] text-slate-100 shadow-2xl shadow-purple-900/10">
        
        {/* Left Side Navigation List */}
        <div className="w-[240px] border-r border-purple-500/10 bg-[#06070a] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 px-2 pb-4 text-purple-400">
              <Settings className="h-5 w-5 animate-spin-slow" />
              <span className="font-semibold text-lg tracking-wider">Editor Settings</span>
            </div>
            
            <div className="space-y-1">
              {SETTINGS_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => setActiveSection(sec.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-purple-600/20 text-purple-400 border-l-2 border-purple-500'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-2 py-1 text-[11px] text-slate-500 font-mono">
            Alpha Engine v2.4.0-prod
          </div>
        </div>

        {/* Right Side Content Section */}
        <div className="flex flex-1 flex-col justify-between bg-[#08090f]/95 p-6">
          <div className="overflow-y-auto pr-2">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-purple-500/10">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                {SETTINGS_SECTIONS.find(s => s.id === activeSection)?.label}
              </h3>
              <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-white/5 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Switcher */}
            <div className="py-4 space-y-4">
              
              {activeSection === 'general' && (
                <div className="space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Project Aspect Ratio</div>
                      <div className="text-xs text-slate-400">Default dimensions container for previews</div>
                    </div>
                    <div className="flex gap-1.5 bg-[#030308] p-1 rounded-lg border border-purple-500/10">
                      {(['16:9', '9:16', '1:1', '4:5', '21:9'] as const).map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => handleSelect('aspectRatio', ratio)}
                          className={`px-2.5 py-1 text-xs rounded font-mono transition ${
                            localSettings.aspectRatio === ratio
                              ? 'bg-purple-600 text-white shadow'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <hr className="border-purple-500/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Default Clip Duration</div>
                      <div className="text-xs text-slate-400">Initial duration in seconds for imported images</div>
                    </div>
                    <input
                      type="number"
                      value={localSettings.defaultDuration}
                      onChange={(e) => handleSelect('defaultDuration', Number(e.target.value))}
                      className="w-16 rounded bg-[#030308] border border-purple-500/15 py-1 px-2 text-center text-white"
                      min={1}
                      max={60}
                    />
                  </div>

                  <hr className="border-purple-500/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Timeline Target Frame Rate</div>
                      <div className="text-xs text-slate-400">Determines visual rendering steps (FPS)</div>
                    </div>
                    <select
                      value={localSettings.defaultFrameRate}
                      onChange={(e) => handleSelect('defaultFrameRate', Number(e.target.value))}
                      className="bg-[#030308] border border-purple-500/15 text-white rounded py-1 px-2 text-sm"
                    >
                      <option value={24}>24 fps (Cinematic)</option>
                      <option value={30}>30 fps (Broadcast)</option>
                      <option value={60}>60 fps (High Smoothness)</option>
                    </select>
                  </div>
                </div>
              )}

              {activeSection === 'project' && (
                <div className="space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Background Color</div>
                      <div className="text-slate-400 text-xs">Canvas border backdrop color</div>
                    </div>
                    <input
                      type="color"
                      value={localSettings.backgroundColor}
                      onChange={(e) => handleSelect('backgroundColor', e.target.value)}
                      className="w-10 h-7 rounded bg-transparent cursor-pointer border-0"
                    />
                  </div>

                  <hr className="border-purple-500/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Auto Adjust Clip Spacings</div>
                      <div className="text-slate-400 text-xs">Closes small blank intervals automatically</div>
                    </div>
                    <button
                      onClick={() => handleToggle('autoAdjustClips')}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                        localSettings.autoAdjustClips ? 'bg-purple-600' : 'bg-slate-700'
                      }`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        localSettings.autoAdjustClips ? 'translate-x-5.5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              )}

              {activeSection === 'ai' && (
                <div className="space-y-4 text-sm text-slate-300">
                  <p className="text-xs text-purple-300 bg-purple-950/20 p-2.5 rounded border border-purple-500/20">
                    AI models are processed securely server-side. Gemini 3.5 provides lightning-fast scripts and subtitles, and Gemini Voice generates high quality speech models.
                  </p>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-purple-500 rounded bg-[#030308]" />
                      <span>Smart transitions (Auto blend edits matching video beats)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-purple-500 rounded bg-[#030308]" />
                      <span>Use Gemini Auto Highlight finder during smart trim</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-purple-500 rounded bg-[#030308]" />
                      <span>Social Media Auto-Reframe (Smart vertical crops)</span>
                    </label>
                  </div>
                </div>
              )}

              {activeSection === 'performance' && (
                <div className="space-y-4 text-sm">
                  <div className="bg-slate-900/40 p-3 rounded border border-purple-500/10 flex items-center gap-3">
                    <Database className="h-5 w-5 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-white">Browser Cache Allocation</div>
                      <div className="text-[11px] text-slate-400">Available Storage: 2.4 GB / 10 GB allocated</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between">
                      <span>Enable hardware-accelerated Canvas WebCodecs</span>
                      <input type="checkbox" defaultChecked className="accent-purple-500" />
                    </label>
                    <label className="flex items-center justify-between">
                      <span>Proxy previews (Generate low-res 480p preview files)</span>
                      <input type="checkbox" defaultChecked className="accent-purple-500" />
                    </label>
                  </div>
                </div>
              )}

              {activeSection === 'shortcuts' && (
                <div className="space-y-2 text-xs font-mono max-h-[220px] overflow-y-auto">
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Play / Pause</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">Space</span></div>
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Split selected Clip</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">S</span></div>
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Delete Clip</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">Del / Backspace</span></div>
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Undo Action</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">Ctrl + Z</span></div>
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Redo Action</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">Ctrl + Y</span></div>
                  <div className="flex justify-between py-1 border-b border-white/5"><span className="text-slate-400">Duplicate Clip</span><span className="bg-slate-800 px-1.5 rounded text-purple-300">Ctrl + D</span></div>
                </div>
              )}

              {activeSection === 'appearance' && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Visual Tooltips</div>
                      <div className="text-slate-400 text-xs">Hover guidance tags across tools</div>
                    </div>
                    <button
                      onClick={() => handleToggle('tooltips')}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                        localSettings.tooltips ? 'bg-purple-600' : 'bg-slate-700'
                      }`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        localSettings.tooltips ? 'translate-x-5.5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  
                  <hr className="border-purple-500/10" />

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Smooth Transitions Animation</div>
                      <div className="text-slate-400 text-xs text-left">Animate menus and slider handles</div>
                    </div>
                    <button
                      onClick={() => handleToggle('previewAnimation')}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                        localSettings.previewAnimation ? 'bg-purple-600' : 'bg-slate-700'
                      }`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        localSettings.previewAnimation ? 'translate-x-5.5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              )}

              {activeSection === 'autosave' && (
                <div className="space-y-4 text-sm text-slate-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Enable Real-Time Cloud Save</div>
                      <div className="text-xs text-slate-400">Save project automatically after each timeline drag</div>
                    </div>
                    <input type="checkbox" defaultChecked className="accent-purple-500" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs text-slate-400">Automatic backup copies are saved every 5 minutes in LocalStorage as fallback.</span>
                  </div>
                </div>
              )}

              {activeSection === 'about' && (
                <div className="text-center py-6 space-y-3">
                  <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-500 tracking-widest uppercase">
                    Alpha Video Editor
                  </div>
                  <p className="text-xs text-slate-400">
                    High Performance Full-Stack AI Video Post Production Platform. Built using React, Node.js, and Google Gemini AI suite.
                  </p>
                  <p className="text-xs text-slate-500 font-mono">
                    All Rights Reserved. © 2026 Alpha Systems.
                  </p>
                </div>
              )}

            </div>
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-purple-500/10">
            <button
              onClick={onClose}
              className="rounded-lg border border-purple-500/20 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 active:bg-white/10"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-lg hover:bg-purple-500 active:bg-purple-700 transition"
            >
              Apply Settings
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
