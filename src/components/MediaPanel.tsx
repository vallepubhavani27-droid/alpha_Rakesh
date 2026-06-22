import React, { useState } from 'react';
import { Search, SlidersHorizontal, Upload, Video, Image, Volume2, Plus, Sparkles } from 'lucide-react';
import { MediaItem } from '../types';

interface MediaPanelProps {
  onAddMediaToTimeline: (media: MediaItem) => void;
  uploadedMedia: MediaItem[];
  onUploadMedia: (files: FileList) => void;
}

const STOCK_VIDEOS: MediaItem[] = [
  {
    id: 'stock-vid-1',
    name: 'Serene Mountain Reflection',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=150&auto=format&fit=crop&q=60',
    duration: 10,
    size: '4.8 MB'
  },
  {
    id: 'stock-vid-2',
    name: 'Golden Forest Corridor',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=150&auto=format&fit=crop&q=60',
    duration: 8,
    size: '3.9 MB'
  },
  {
    id: 'stock-vid-3',
    name: 'Sunset Balloon Ascent',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=60',
    duration: 12,
    size: '6.1 MB'
  },
  {
    id: 'stock-vid-4',
    name: 'Neon City Night Lights',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=150&auto=format&fit=crop&q=60',
    duration: 9,
    size: '4.2 MB'
  },
  {
    id: 'stock-vid-5',
    name: 'Deep Blue Ocean Waves',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=150&auto=format&fit=crop&q=60',
    duration: 11,
    size: '5.2 MB'
  }
];

const STOCK_IMAGES: MediaItem[] = [
  {
    id: 'stock-img-1',
    name: 'Epic Watermark Star',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?w=800&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?w=150&auto=format&fit=crop&q=60',
    duration: 5,
    size: '350 KB'
  },
  {
    id: 'stock-img-2',
    name: 'Retro Lens Flare overlay',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=800&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=150&auto=format&fit=crop&q=60',
    duration: 5,
    size: '420 KB'
  }
];

const STOCK_AUDIO: MediaItem[] = [
  {
    id: 'stock-aud-1',
    name: 'Inspiring Background Music',
    type: 'audio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 372,
    size: '8.4 MB'
  },
  {
    id: 'stock-aud-2',
    name: 'Upbeat Energetic Synth Beat',
    type: 'audio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 423,
    size: '9.1 MB'
  },
  {
    id: 'stock-aud-3',
    name: 'Cinematic Voice Over Guide',
    type: 'audio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    duration: 302,
    size: '6.8 MB'
  }
];

export default function MediaPanel({ onAddMediaToTimeline, uploadedMedia, onUploadMedia }: MediaPanelProps) {
  const [activeTab, setActiveTab] = useState<'project' | 'stock' | 'images' | 'audio'>('project');
  const [searchQuery, setSearchQuery] = useState('');
  const [dragOverEx, setDragOverEx] = useState(false);
  const [gridCols, setGridCols] = useState<number>(2); // 1 = Large, 2 = Medium, 3 = Small, 4 = Mini

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverEx(true);
  };

  const handleDragLeave = () => {
    setDragOverEx(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverEx(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadMedia(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadMedia(e.target.files);
    }
  };

  // Switch assets based on tab
  const getFilteredAssets = () => {
    let list: MediaItem[] = [];
    if (activeTab === 'project') list = uploadedMedia;
    else if (activeTab === 'stock') list = STOCK_VIDEOS;
    else if (activeTab === 'images') list = STOCK_IMAGES;
    else if (activeTab === 'audio') list = STOCK_AUDIO;

    return list.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  return (
    <div className="w-full border-r border-purple-500/15 bg-slate-950/95 flex flex-col h-full text-xs text-left">
      
      {/* Category Tabs */}
      <div className="grid grid-cols-4 border-b border-purple-500/10 font-mono text-[10px] font-bold text-slate-400 bg-black/30">
        {[
          { id: 'project', label: 'Project Media' },
          { id: 'stock', label: 'Stock Videos' },
          { id: 'images', label: 'Images' },
          { id: 'audio', label: 'Audio' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3 text-center border-b transition truncate px-0.5 ${
              activeTab === tab.id
                ? 'text-purple-400 border-purple-500 bg-[#08090f]/10'
                : 'text-slate-500 border-transparent hover:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Media Upload area (for Project Media page) */}
      {activeTab === 'project' && (
        <div className="p-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center space-y-3 transition-all ${
              dragOverEx
                ? 'border-purple-500 bg-purple-500/10 scale-[1.02]'
                : 'border-purple-500/20 bg-slate-900/10 hover:border-purple-500/30'
            }`}
          >
            <div className="p-3 rounded-full bg-purple-500/10 text-purple-400">
              <Upload className="h-5 w-5 animate-bounce" />
            </div>
            <div>
              <p className="font-bold text-slate-300">Drag & drop media here</p>
              <p className="text-[10px] text-slate-500 mt-1">Supports MP4, MOV, MP3, PNG, JPG</p>
            </div>
            <label className="py-1.5 px-4 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-[11px] font-bold text-white rounded-lg cursor-pointer transition">
              Upload Media
              <input
                type="file"
                multiple
                accept="video/*,audio/*,image/*"
                onChange={handleFileInput}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* Search and Filters toolbar */}
      <div className="px-4 pb-2 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search media..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#030307] border border-purple-500/10 rounded-lg pl-8 pr-3 py-1.5 outline-none text-slate-300 focus:border-purple-500/40 text-[11px]"
          />
        </div>
        <button 
          onClick={() => setGridCols(prev => prev === 2 ? 3 : prev === 3 ? 4 : prev === 4 ? 1 : 2)}
          className="p-2 border border-purple-500/10 rounded-lg bg-slate-900/40 text-purple-400 hover:text-white hover:bg-slate-800 transition"
          title="Toggle Grid layout style"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Grid Size / Zoom Controller */}
      <div className="px-4 pb-3 flex items-center justify-between gap-3 border-b border-purple-500/5 mb-3 bg-black/10 py-1">
        <span className="text-[9px] text-slate-400 font-mono font-bold tracking-wider uppercase">Grid Scale</span>
        
        <div className="flex items-center gap-1.5 flex-1 max-w-[130px]">
          <button 
            type="button"
            onClick={() => setGridCols(prev => Math.min(4, prev + 1))}
            disabled={gridCols === 4}
            className="text-[9px] font-bold bg-slate-900 border border-purple-500/10 hover:border-purple-500/30 text-purple-400 px-1.5 py-0.5 rounded cursor-pointer disabled:opacity-30"
            title="Smaller thumbnails"
          >
            A-
          </button>
          
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={5 - gridCols} // Converts cols count into inverted slider logic (higher value is bigger card)
            onChange={(e) => setGridCols(5 - Number(e.target.value))}
            className="w-full accent-purple-500 h-1 bg-slate-800 rounded-lg cursor-pointer max-w-[70px]"
          />
          
          <button 
            type="button"
            onClick={() => setGridCols(prev => Math.max(1, prev - 1))}
            disabled={gridCols === 1}
            className="text-[9px] font-bold bg-slate-900 border border-purple-500/10 hover:border-purple-500/30 text-purple-400 px-1.5 py-0.5 rounded cursor-pointer disabled:opacity-30"
            title="Larger thumbnails"
          >
            A+
          </button>
        </div>

        <span className="text-[8.5px] font-mono text-slate-400 bg-[#0d0e1b] px-1.5 py-0.5 rounded border border-purple-500/15">
          {gridCols === 1 ? '1 Card' : gridCols === 2 ? '2 Cards' : gridCols === 3 ? '3 Cards' : '4 Cards'}
        </span>
      </div>

      {/* Grid of contents */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
        {getFilteredAssets().length === 0 ? (
          <div className="h-[180px] flex flex-col justify-center items-center text-center text-slate-500 space-y-2">
            {activeTab === 'project' ? (
              <>
                <Sparkles className="h-8 w-8 text-slate-600" />
                <p className="text-[11px]">Your uploaded media appears here.</p>
              </>
            ) : (
              <p className="text-[11px]">No matching stock files found.</p>
            )}
          </div>
        ) : (
          <div className={`grid ${gridCols === 1 ? 'grid-cols-1' : gridCols === 2 ? 'grid-cols-2' : gridCols === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-2.5`}>
            {getFilteredAssets().map((item) => {
              const isMini = gridCols >= 3;
              return (
                <div
                  key={item.id}
                  className="group relative rounded-lg border border-purple-500/10 overflow-hidden bg-[#0a0b12]/50 hover:border-purple-500/30 transition-all shadow"
                >
                  {/* Media Preview Box */}
                  <div className="aspect-video w-full bg-slate-950 flex items-center justify-center text-slate-600 relative overflow-hidden">
                    {item.type === 'video' ? (
                      item.thumbnailUrl ? (
                        <img src={item.thumbnailUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Video className="h-5 w-5" />
                      )
                    ) : item.type === 'image' ? (
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full bg-[#10121d] flex flex-col items-center justify-center p-2">
                        <Volume2 className="h-4 w-4 text-purple-400" />
                        {!isMini && <div className="text-[8px] font-mono mt-1 text-slate-500">AUDIO</div>}
                      </div>
                    )}

                    {/* Hover Floating Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1">
                      <button
                        onClick={() => onAddMediaToTimeline(item)}
                        className={`bg-purple-600 hover:bg-purple-500 hover:scale-105 active:scale-95 text-white rounded-full transition cursor-pointer ${isMini ? 'p-1' : 'p-1.5'}`}
                        title="Add to timeline"
                      >
                        <Plus className={isMini ? 'h-3 w-3' : 'h-4 w-4'} />
                      </button>
                    </div>

                    {item.duration > 0 && !isMini && (
                      <div className="absolute bottom-1 right-1 bg-black/75 px-1 rounded font-mono text-[9px] text-purple-300">
                        {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
                      </div>
                    )}
                  </div>

                  {/* Subtext info */}
                  <div className={`${isMini ? 'p-1' : 'p-2'} space-y-0.5 overflow-hidden`}>
                    <div className={`font-bold text-slate-200 truncate group-hover:text-purple-400 transition ${isMini ? 'text-[9.5px]' : 'text-[11px]'}`} title={item.name}>
                      {item.name}
                    </div>
                    {!isMini && (
                      <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                        <span className="uppercase">{item.type}</span>
                        <span>{item.size}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
