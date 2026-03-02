import { useRef, useCallback, useEffect, useState } from 'react'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { Rnd } from 'react-rnd'
import { Trash2, Move, Sparkles } from 'lucide-react'
import { useBoardStore } from '../store/boardStore'
import type { BoardItem, TextContent, ImageContent, VideoContent } from '../types/board'

function ItemToolbar({ itemId }: { itemId: string }) {
  const removeItem = useBoardStore((s) => s.removeItem)

  return (
    <div
      className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/70 backdrop-blur-md rounded-full px-2.5 py-1.5 shadow-2xl border border-white/[0.08]"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => removeItem(itemId)}
        className="p-1.5 text-red-400 hover:text-red-300 hover:bg-white/10 rounded-full transition-all duration-150"
        title="Delete"
      >
        <Trash2 size={13} />
      </button>
      <div className="w-px h-4 bg-white/[0.12]" />
      <div className="p-1.5 text-gray-500 cursor-move">
        <Move size={13} />
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="text-center">
        <div className="animate-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-white/[0.06] flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
            <Sparkles size={28} className="text-violet-400/70 animate-breathe" />
          </div>
        </div>
        <h2 className="text-white/70 text-xl font-medium tracking-tight animate-slide-up-delay-1">
          Your vision starts here
        </h2>
        <p className="text-white/30 text-sm mt-2 max-w-xs mx-auto animate-slide-up-delay-2">
          Add text, images, or videos to bring your goals to life
        </p>
      </div>
    </div>
  )
}

function TextContentRenderer({
  item,
  isEditing,
}: {
  item: BoardItem
  isEditing: boolean
}) {
  const content = item.content as TextContent
  const updateItemContent = useBoardStore((s) => s.updateItemContent)
  const setEditingItem = useBoardStore((s) => s.setEditingItem)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditing && contentRef.current) {
      contentRef.current.focus()
      // Place cursor at end
      const selection = window.getSelection()
      if (selection) {
        const range = document.createRange()
        range.selectNodeContents(contentRef.current)
        range.collapse(false)
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
  }, [isEditing])

  const handleBlur = () => {
    if (contentRef.current) {
      updateItemContent(item.id, { html: contentRef.current.innerHTML })
    }
    setEditingItem(null)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      handleBlur()
    }
    // Stop propagation to prevent canvas shortcuts while editing
    e.stopPropagation()
  }

  if (isEditing) {
    return (
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        className="w-full h-full p-4 overflow-auto outline-none cursor-text"
        style={{
          backgroundColor: content.bgColor,
          color: content.textColor,
          fontSize: `${content.fontSize}px`,
          fontFamily: content.fontFamily,
        }}
        dangerouslySetInnerHTML={{ __html: content.html }}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      />
    )
  }

  return (
    <div
      className="w-full h-full p-4 overflow-hidden select-none"
      style={{
        backgroundColor: content.bgColor,
        color: content.textColor,
        fontSize: `${content.fontSize}px`,
        fontFamily: content.fontFamily,
      }}
      dangerouslySetInnerHTML={{ __html: content.html }}
    />
  )
}

function BoardItemRenderer({ item }: { item: BoardItem }) {
  const updateItem = useBoardStore((s) => s.updateItem)
  const selectedItemId = useBoardStore((s) => s.selectedItemId)
  const editingItemId = useBoardStore((s) => s.editingItemId)
  const setSelectedItem = useBoardStore((s) => s.setSelectedItem)
  const setEditingItem = useBoardStore((s) => s.setEditingItem)
  const bringToFront = useBoardStore((s) => s.bringToFront)
  const isSelected = selectedItemId === item.id
  const isEditing = editingItemId === item.id

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedItem(item.id)
    bringToFront(item.id)
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (item.type === 'text') {
      setEditingItem(item.id)
    }
  }

  const renderContent = () => {
    switch (item.type) {
      case 'text':
        return <TextContentRenderer item={item} isEditing={isEditing} />
      case 'image': {
        const content = item.content as ImageContent
        return (
          <div className="w-full h-full relative">
            <img
              src={content.url}
              alt={content.alt}
              className="w-full h-full object-cover select-none"
              draggable={false}
            />
            {content.attribution && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-1">
                <p className="text-white/50 text-[9px] truncate">{content.attribution}</p>
              </div>
            )}
          </div>
        )
      }
      case 'video': {
        const content = item.content as VideoContent
        if (content.embedUrl) {
          return (
            <iframe
              src={content.embedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )
        }
        return (
          <video src={content.url} className="w-full h-full object-cover" controls />
        )
      }
    }
  }

  return (
    <Rnd
      size={{ width: item.width, height: item.height }}
      position={{ x: item.x, y: item.y }}
      onDragStop={(_e, d) => {
        updateItem(item.id, { x: d.x, y: d.y })
      }}
      onResizeStop={(_e, _dir, ref, _delta, position) => {
        updateItem(item.id, {
          width: parseInt(ref.style.width, 10),
          height: parseInt(ref.style.height, 10),
          x: position.x,
          y: position.y,
        })
      }}
      style={{ zIndex: item.zIndex }}
      onMouseDown={handleMouseDown}
      bounds={false}
      enableResizing={isSelected}
      disableDragging={isEditing}
      className="group"
    >
      <div
        className={`w-full h-full rounded-2xl overflow-hidden transition-all duration-200 ${
          isSelected
            ? 'shadow-[0_0_0_2px_rgba(168,140,255,0.6),0_12px_40px_rgba(0,0,0,0.5)]'
            : 'shadow-[0_4px_24px_rgba(0,0,0,0.4)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
        }`}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        data-item-id={item.id}
      >
        {renderContent()}
      </div>
      {isSelected && !isEditing && <ItemToolbar itemId={item.id} />}
      {isSelected && (
        <>
          <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-violet-400 rounded-full border-2 border-white/90 shadow-lg shadow-violet-500/30" />
          <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-violet-400 rounded-full border-2 border-white/90 shadow-lg shadow-violet-500/30" />
          <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-violet-400 rounded-full border-2 border-white/90 shadow-lg shadow-violet-500/30" />
          <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-violet-400 rounded-full border-2 border-white/90 shadow-lg shadow-violet-500/30" />
        </>
      )}
    </Rnd>
  )
}

export function Canvas() {
  const board = useBoardStore((s) => s.board)
  const setSelectedItem = useBoardStore((s) => s.setSelectedItem)
  const setEditingItem = useBoardStore((s) => s.setEditingItem)
  const selectedItemId = useBoardStore((s) => s.selectedItemId)
  const editingItemId = useBoardStore((s) => s.editingItemId)
  const removeItem = useBoardStore((s) => s.removeItem)
  const addItem = useBoardStore((s) => s.addItem)
  const undo = useBoardStore((s) => s.undo)
  const redo = useBoardStore((s) => s.redo)
  const transformRef = useRef(null)
  const isEmpty = board.items.length === 0
  const [isDragOver, setIsDragOver] = useState(false)

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedItem(null)
      setEditingItem(null)
    }
  }, [setSelectedItem, setEditingItem])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      // Undo: Ctrl+Z
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !isTyping) {
        e.preventDefault()
        undo()
        return
      }

      // Redo: Ctrl+Shift+Z
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey && !isTyping) {
        e.preventDefault()
        redo()
        return
      }

      // Delete selected item
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedItemId && !isTyping) {
        removeItem(selectedItemId)
        return
      }

      // Escape: deselect / stop editing
      if (e.key === 'Escape') {
        if (editingItemId) {
          setEditingItem(null)
        } else {
          setSelectedItem(null)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedItemId, editingItemId, removeItem, undo, redo, setSelectedItem, setEditingItem])

  // File drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    files.forEach((file) => {
      const url = URL.createObjectURL(file)

      if (file.type.startsWith('image/')) {
        const img = new Image()
        img.onload = () => {
          const maxWidth = 400
          const scale = maxWidth / img.width
          addItem({
            id: crypto.randomUUID(),
            type: 'image',
            x: 300 + Math.random() * 200,
            y: 300 + Math.random() * 200,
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
      } else if (file.type.startsWith('video/')) {
        addItem({
          id: crypto.randomUUID(),
          type: 'video',
          x: 300 + Math.random() * 200,
          y: 300 + Math.random() * 200,
          width: 480,
          height: 270,
          zIndex: Date.now(),
          rotation: 0,
          content: {
            url,
            storagePath: null,
            embedUrl: null,
          },
        })
      }
    })
  }, [addItem])

  return (
    <div
      className="flex-1 overflow-hidden relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drop overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-40 bg-violet-500/10 border-2 border-dashed border-violet-400/30 flex items-center justify-center pointer-events-none">
          <div className="bg-black/60 backdrop-blur-md rounded-2xl px-8 py-4 border border-violet-400/20">
            <p className="text-violet-300/80 text-sm font-medium">Drop files to add to board</p>
          </div>
        </div>
      )}

      <TransformWrapper
        ref={transformRef}
        initialScale={1}
        minScale={0.1}
        maxScale={3}
        limitToBounds={false}
        panning={{
          velocityDisabled: true,
        }}
        wheel={{ step: 0.08 }}
        doubleClick={{ disabled: true }}
      >
        <TransformComponent
          wrapperStyle={{ width: '100%', height: '100%' }}
          contentStyle={{
            width: '4000px',
            height: '4000px',
            position: 'relative',
          }}
        >
          <div
            className="w-full h-full relative"
            style={{
              background: `
                radial-gradient(ellipse at 20% 50%, rgba(120, 80, 200, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 20%, rgba(100, 140, 240, 0.06) 0%, transparent 50%),
                radial-gradient(ellipse at 60% 80%, rgba(200, 100, 180, 0.05) 0%, transparent 50%),
                ${board.backgroundColor}
              `,
              backgroundAttachment: 'fixed',
            }}
            onMouseDown={handleCanvasMouseDown}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
                `,
                backgroundSize: '40px 40px',
              }}
            />
            {isEmpty && <EmptyState />}
            {board.items.map((item) => (
              <BoardItemRenderer key={item.id} item={item} />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  )
}
