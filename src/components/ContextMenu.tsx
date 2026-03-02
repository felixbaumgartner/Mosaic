import { useState, useEffect, useCallback } from 'react'
import { ArrowUpToLine, ArrowDownToLine, Trash2, Copy } from 'lucide-react'
import { useBoardStore } from '../store/boardStore'

interface MenuPosition {
  x: number
  y: number
  itemId: string
}

export function ContextMenu() {
  const [menu, setMenu] = useState<MenuPosition | null>(null)
  const bringToFront = useBoardStore((s) => s.bringToFront)
  const sendToBack = useBoardStore((s) => s.sendToBack)
  const removeItem = useBoardStore((s) => s.removeItem)
  const addItem = useBoardStore((s) => s.addItem)
  const board = useBoardStore((s) => s.board)

  const handleContextMenu = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement
    const rndEl = target.closest('[data-item-id]') as HTMLElement | null
    if (rndEl) {
      e.preventDefault()
      const itemId = rndEl.getAttribute('data-item-id')
      if (itemId) {
        setMenu({ x: e.clientX, y: e.clientY, itemId })
      }
    } else {
      setMenu(null)
    }
  }, [])

  const handleClick = useCallback(() => {
    setMenu(null)
  }, [])

  useEffect(() => {
    window.addEventListener('contextmenu', handleContextMenu)
    window.addEventListener('click', handleClick)
    window.addEventListener('scroll', handleClick, true)
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu)
      window.removeEventListener('click', handleClick)
      window.removeEventListener('scroll', handleClick, true)
    }
  }, [handleContextMenu, handleClick])

  if (!menu) return null

  const handleAction = (action: () => void) => {
    action()
    setMenu(null)
  }

  const handleDuplicate = () => {
    const item = board.items.find((i) => i.id === menu.itemId)
    if (item) {
      addItem({
        ...item,
        id: crypto.randomUUID(),
        x: item.x + 30,
        y: item.y + 30,
        zIndex: Date.now(),
      })
    }
    setMenu(null)
  }

  const menuItems = [
    {
      label: 'Bring to front',
      icon: ArrowUpToLine,
      action: () => handleAction(() => bringToFront(menu.itemId)),
    },
    {
      label: 'Send to back',
      icon: ArrowDownToLine,
      action: () => handleAction(() => sendToBack(menu.itemId)),
    },
    { type: 'divider' as const },
    {
      label: 'Duplicate',
      icon: Copy,
      action: handleDuplicate,
    },
    { type: 'divider' as const },
    {
      label: 'Delete',
      icon: Trash2,
      action: () => handleAction(() => removeItem(menu.itemId)),
      danger: true,
    },
  ]

  return (
    <div
      className="fixed z-[9999] bg-white/95 backdrop-blur-xl rounded-xl border border-violet-200/40 shadow-[0_8px_30px_rgba(120,80,160,0.12)] py-1.5 min-w-[180px]"
      style={{ left: menu.x, top: menu.y }}
    >
      {menuItems.map((item, index) => {
        if ('type' in item && item.type === 'divider') {
          return <div key={index} className="my-1 border-t border-violet-100/60" />
        }
        if (!('label' in item)) return null
        const Icon = item.icon
        return (
          <button
            key={item.label}
            onClick={item.action}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] transition-colors ${
              item.danger
                ? 'text-red-500/80 hover:text-red-600 hover:bg-red-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-violet-50'
            }`}
          >
            <Icon size={14} />
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
