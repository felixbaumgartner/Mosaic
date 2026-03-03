import { useState, useEffect } from 'react'
import { Toolbar } from './components/Toolbar'
import { Canvas } from './components/Canvas'
import { ActionBar } from './components/ActionBar'
import { VideoModal } from './components/VideoModal'
import { ContextMenu } from './components/ContextMenu'
import { useBoardStore } from './store/boardStore'

function App() {
  const [videoModalOpen, setVideoModalOpen] = useState(false)
  const loadFromStorage = useBoardStore((s) => s.loadFromStorage)
  const isLoading = useBoardStore((s) => s.isLoading)

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-violet-300/70 text-sm">Loading your board...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0a0f] animate-fade-in">
      <Toolbar />
      <div className="flex-1 relative overflow-hidden">
        <Canvas />
        <ActionBar
          onOpenVideoModal={() => setVideoModalOpen(true)}
        />
      </div>
      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
      <ContextMenu />
    </div>
  )
}

export default App
