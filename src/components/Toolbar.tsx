import { Check, CloudOff, Loader } from 'lucide-react'
import { useBoardStore } from '../store/boardStore'

export function Toolbar() {
  const boardName = useBoardStore((s) => s.board.name)
  const saveStatus = useBoardStore((s) => s.saveStatus)

  const statusConfig = {
    saved: { icon: Check, text: 'Saved', className: 'text-emerald-400' },
    saving: { icon: Loader, text: 'Saving...', className: 'text-amber-400 animate-spin' },
    unsaved: { icon: CloudOff, text: 'Unsaved', className: 'text-white/40' },
  }

  const status = statusConfig[saveStatus]
  const StatusIcon = status.icon

  return (
    <div className="h-13 bg-black/40 backdrop-blur-2xl border-b border-white/[0.04] flex items-center justify-between px-5 shrink-0 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <span className="text-white text-xs font-bold">M</span>
          </div>
          <h1 className="text-white/90 font-semibold text-[15px] tracking-tight">Mosaic</h1>
        </div>
        <div className="w-px h-4 bg-white/[0.06]" />
        <span className="text-white/30 text-sm">{boardName}</span>
      </div>

      <div className="flex items-center gap-1.5">
        <StatusIcon size={12} className={status.className} />
        <span className={`text-xs ${status.className}`}>
          {status.text}
        </span>
      </div>
    </div>
  )
}
