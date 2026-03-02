import { Type, ImagePlus, Video, Trash2, Undo2, Redo2 } from 'lucide-react'
import { useBoardStore } from '../store/boardStore'
import type { BoardItem, TextContent } from '../types/board'

function createTextItem(): BoardItem {
  return {
    id: crypto.randomUUID(),
    type: 'text',
    x: 200 + Math.random() * 200,
    y: 200 + Math.random() * 200,
    width: 250,
    height: 150,
    zIndex: Date.now(),
    rotation: 0,
    content: {
      html: '<ul><li>Double-click to edit</li></ul>',
      fontSize: 16,
      fontFamily: 'Inter, sans-serif',
      bgColor: '#2d2640',
      textColor: '#f0eaf8',
    } as TextContent,
  }
}

interface ActionBarProps {
  onOpenVideoModal: () => void
}

export function ActionBar({ onOpenVideoModal }: ActionBarProps) {
  const addItem = useBoardStore((s) => s.addItem)
  const removeItem = useBoardStore((s) => s.removeItem)
  const selectedItemId = useBoardStore((s) => s.selectedItemId)
  const undo = useBoardStore((s) => s.undo)
  const redo = useBoardStore((s) => s.redo)
  const canUndo = useBoardStore((s) => s.canUndo)
  const canRedo = useBoardStore((s) => s.canRedo)

  const handleAddText = () => {
    addItem(createTextItem())
  }

  const handleAddImage = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        const maxWidth = 400
        const scale = maxWidth / img.width
        addItem({
          id: crypto.randomUUID(),
          type: 'image',
          x: 200 + Math.random() * 200,
          y: 200 + Math.random() * 200,
          width: maxWidth,
          height: img.height * scale,
          zIndex: Date.now(),
          rotation: 0,
          content: {
            url,
            storagePath: null,
            alt: file.name,
            source: 'upload' as const,
            attribution: null,
          },
        })
      }
      img.src = url
    }
    input.click()
  }

  const handleDelete = () => {
    if (selectedItemId) {
      removeItem(selectedItemId)
    }
  }

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up-delay-2">
      <div className="flex items-center gap-1 bg-black/50 backdrop-blur-2xl rounded-full px-2 py-1.5 shadow-[0_8px_40px_rgba(0,0,0,0.5)] border border-white/[0.06]">
        {/* Undo/Redo */}
        <button
          onClick={() => undo()}
          disabled={!canUndo()}
          className="p-2 text-white/30 hover:text-white/60 disabled:text-white/10 disabled:hover:text-white/10 rounded-full transition-all duration-200"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={15} />
        </button>
        <button
          onClick={() => redo()}
          disabled={!canRedo()}
          className="p-2 text-white/30 hover:text-white/60 disabled:text-white/10 disabled:hover:text-white/10 rounded-full transition-all duration-200"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={15} />
        </button>

        <div className="w-px h-5 bg-white/[0.06]" />

        <button
          onClick={handleAddText}
          className="flex items-center gap-2 px-5 py-2 text-white/50 hover:text-white hover:bg-white/[0.08] rounded-full transition-all duration-200 text-[13px] font-medium"
          title="Add text card"
        >
          <Type size={15} />
          <span>Text</span>
        </button>

        <div className="w-px h-5 bg-white/[0.06]" />

        <button
          onClick={handleAddImage}
          className="flex items-center gap-2 px-5 py-2 text-white/50 hover:text-white hover:bg-white/[0.08] rounded-full transition-all duration-200 text-[13px] font-medium"
          title="Upload image"
        >
          <ImagePlus size={15} />
          <span>Image</span>
        </button>

        <div className="w-px h-5 bg-white/[0.06]" />

        <button
          onClick={onOpenVideoModal}
          className="flex items-center gap-2 px-5 py-2 text-white/50 hover:text-white hover:bg-white/[0.08] rounded-full transition-all duration-200 text-[13px] font-medium"
          title="Add video"
        >
          <Video size={15} />
          <span>Video</span>
        </button>

        {selectedItemId && (
          <>
            <div className="w-px h-5 bg-white/[0.06]" />
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 text-red-400/70 hover:text-red-300 hover:bg-red-500/10 rounded-full transition-all duration-200 text-[13px] font-medium"
              title="Delete selected"
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
