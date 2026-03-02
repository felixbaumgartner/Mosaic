import { useState, useRef } from 'react'
import { X, Link, Upload, Video } from 'lucide-react'
import { useBoardStore } from '../store/boardStore'

interface VideoModalProps {
  isOpen: boolean
  onClose: () => void
}

function parseVideoUrl(url: string): string | null {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`

  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`

  return null
}

export function VideoModal({ isOpen, onClose }: VideoModalProps) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'url' | 'upload'>('url')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const addItem = useBoardStore((s) => s.addItem)

  if (!isOpen) return null

  const handleSubmitUrl = () => {
    if (!url.trim()) return
    const embedUrl = parseVideoUrl(url)
    if (!embedUrl) {
      setError('Please enter a valid YouTube or Vimeo URL')
      return
    }
    addItem({
      id: crypto.randomUUID(),
      type: 'video',
      x: 300 + Math.random() * 200,
      y: 300 + Math.random() * 200,
      width: 480,
      height: 270,
      zIndex: Date.now(),
      rotation: 0,
      content: { url, storagePath: null, embedUrl },
    })
    setUrl('')
    setError(null)
    onClose()
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const videoUrl = URL.createObjectURL(file)
    addItem({
      id: crypto.randomUUID(),
      type: 'video',
      x: 300 + Math.random() * 200,
      y: 300 + Math.random() * 200,
      width: 480,
      height: 270,
      zIndex: Date.now(),
      rotation: 0,
      content: { url: videoUrl, storagePath: null, embedUrl: null },
    })
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmitUrl()
    if (e.key === 'Escape') onClose()
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white/90 backdrop-blur-xl border border-violet-200/40 rounded-2xl shadow-[0_20px_60px_rgba(120,80,160,0.15)] w-[420px] overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-violet-100/60">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-500/20">
              <Video size={14} className="text-white" />
            </div>
            <h3 className="text-gray-800 text-sm font-semibold tracking-tight">Add Video</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-violet-100/60">
          <button
            onClick={() => { setActiveTab('url'); setError(null) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-colors ${
              activeTab === 'url'
                ? 'text-violet-600 border-b-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Link size={13} />
            Paste URL
          </button>
          <button
            onClick={() => { setActiveTab('upload'); setError(null) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-colors ${
              activeTab === 'upload'
                ? 'text-violet-600 border-b-2 border-violet-500'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Upload size={13} />
            Upload File
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {activeTab === 'url' && (
            <div>
              <input
                type="text"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(null) }}
                onKeyDown={handleKeyDown}
                placeholder="https://youtube.com/watch?v=..."
                autoFocus
                className="w-full bg-gray-50 border border-violet-200/50 rounded-xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200/50 transition-all"
              />
              {error && <p className="text-red-500/80 text-xs mt-2">{error}</p>}
              <p className="text-gray-400 text-[11px] mt-2">Supports YouTube and Vimeo links</p>
              <button
                onClick={handleSubmitUrl}
                disabled={!url.trim()}
                className="w-full mt-4 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-500 hover:to-fuchsia-400 disabled:opacity-30 disabled:hover:from-violet-600 disabled:hover:to-fuchsia-500 text-white text-sm font-medium rounded-xl transition-all shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30"
              >
                Add Video
              </button>
            </div>
          )}

          {activeTab === 'upload' && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 border-2 border-dashed border-violet-200/60 rounded-xl text-gray-400 hover:text-violet-500 hover:border-violet-300 hover:bg-violet-50/50 transition-all flex flex-col items-center gap-2"
              >
                <Upload size={24} />
                <span className="text-sm font-medium">Click to select a video file</span>
                <span className="text-[11px] text-gray-300">MP4, WebM, or OGG</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
