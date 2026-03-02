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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-gray-950/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl shadow-2xl w-[420px] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Video size={16} className="text-violet-400/70" />
            <h3 className="text-white/80 text-sm font-medium">Add Video</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/30 hover:text-white/60 rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.06]">
          <button
            onClick={() => { setActiveTab('url'); setError(null) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-colors ${
              activeTab === 'url'
                ? 'text-violet-400 border-b-2 border-violet-400'
                : 'text-white/30 hover:text-white/50'
            }`}
          >
            <Link size={13} />
            Paste URL
          </button>
          <button
            onClick={() => { setActiveTab('upload'); setError(null) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-colors ${
              activeTab === 'upload'
                ? 'text-violet-400 border-b-2 border-violet-400'
                : 'text-white/30 hover:text-white/50'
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
                className="w-full bg-white/[0.06] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-colors"
              />
              {error && <p className="text-red-400/70 text-xs mt-2">{error}</p>}
              <p className="text-white/20 text-[11px] mt-2">Supports YouTube and Vimeo links</p>
              <button
                onClick={handleSubmitUrl}
                disabled={!url.trim()}
                className="w-full mt-4 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:hover:bg-violet-600 text-white text-sm font-medium rounded-xl transition-colors"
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
                className="w-full py-8 border-2 border-dashed border-white/[0.08] rounded-xl text-white/30 hover:text-white/50 hover:border-white/[0.15] transition-colors flex flex-col items-center gap-2"
              >
                <Upload size={24} />
                <span className="text-sm">Click to select a video file</span>
                <span className="text-[11px] text-white/15">MP4, WebM, or OGG</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
