import { create } from 'zustand'
import type { Board, BoardItem, TextContent, ImageContent, VideoContent } from '../types/board'
import { saveBoard, loadBoard } from '../lib/persistence'

interface HistoryEntry {
  board: Board
}

interface BoardState {
  board: Board
  selectedItemId: string | null
  editingItemId: string | null
  saveStatus: 'saved' | 'saving' | 'unsaved'
  isLoading: boolean

  // History
  history: HistoryEntry[]
  historyIndex: number

  // Item actions
  addItem: (item: BoardItem) => void
  updateItem: (id: string, updates: Partial<BoardItem>) => void
  updateItemContent: (id: string, content: Partial<TextContent> | Partial<ImageContent> | Partial<VideoContent>) => void
  removeItem: (id: string) => void
  setSelectedItem: (id: string | null) => void
  setEditingItem: (id: string | null) => void

  // Z-index actions
  bringToFront: (id: string) => void
  sendToBack: (id: string) => void

  // Board actions
  setBackgroundColor: (color: string) => void

  // History actions
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // Persistence
  loadFromStorage: () => Promise<void>
  triggerSave: () => void
}

const MAX_HISTORY = 50

const defaultBoard: Board = {
  id: crypto.randomUUID(),
  name: 'My Vision Board',
  backgroundColor: '#fdf6f0',
  backgroundImageUrl: null,
  items: [],
}

let saveTimeout: ReturnType<typeof setTimeout> | null = null

function debouncedSave(board: Board, setSaveStatus: (status: 'saved' | 'saving' | 'unsaved') => void) {
  if (saveTimeout) clearTimeout(saveTimeout)
  setSaveStatus('unsaved')
  saveTimeout = setTimeout(async () => {
    setSaveStatus('saving')
    await saveBoard(board)
    setSaveStatus('saved')
  }, 1000)
}

function pushHistory(state: BoardState, newBoard: Board): Partial<BoardState> {
  const newHistory = state.history.slice(0, state.historyIndex + 1)
  newHistory.push({ board: newBoard })
  if (newHistory.length > MAX_HISTORY) {
    newHistory.shift()
  }
  return {
    board: newBoard,
    history: newHistory,
    historyIndex: newHistory.length - 1,
    saveStatus: 'unsaved' as const,
  }
}

export const useBoardStore = create<BoardState>((set, get) => ({
  board: defaultBoard,
  selectedItemId: null,
  editingItemId: null,
  saveStatus: 'saved',
  isLoading: true,
  history: [{ board: defaultBoard }],
  historyIndex: 0,

  addItem: (item) => {
    const state = get()
    const newBoard = { ...state.board, items: [...state.board.items, item] }
    const updates = pushHistory(state, newBoard)
    set(updates)
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  updateItem: (id, updates) => {
    const state = get()
    const newBoard = {
      ...state.board,
      items: state.board.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }
    set({ board: newBoard, saveStatus: 'unsaved' })
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  updateItemContent: (id, contentUpdates) => {
    const state = get()
    const newBoard = {
      ...state.board,
      items: state.board.items.map((item) =>
        item.id === id
          ? { ...item, content: { ...item.content, ...contentUpdates } }
          : item
      ),
    }
    set({ board: newBoard, saveStatus: 'unsaved' })
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  removeItem: (id) => {
    const state = get()
    const newBoard = {
      ...state.board,
      items: state.board.items.filter((item) => item.id !== id),
    }
    const updates = pushHistory(state, newBoard)
    set({
      ...updates,
      selectedItemId: state.selectedItemId === id ? null : state.selectedItemId,
      editingItemId: state.editingItemId === id ? null : state.editingItemId,
    })
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  setSelectedItem: (id) => set({ selectedItemId: id }),
  setEditingItem: (id) => set({ editingItemId: id }),

  bringToFront: (id) => {
    const state = get()
    const maxZ = Math.max(...state.board.items.map((i) => i.zIndex), 0)
    const newBoard = {
      ...state.board,
      items: state.board.items.map((item) =>
        item.id === id ? { ...item, zIndex: maxZ + 1 } : item
      ),
    }
    set({ board: newBoard, saveStatus: 'unsaved' })
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  sendToBack: (id) => {
    const state = get()
    const minZ = Math.min(...state.board.items.map((i) => i.zIndex), 0)
    const newBoard = {
      ...state.board,
      items: state.board.items.map((item) =>
        item.id === id ? { ...item, zIndex: minZ - 1 } : item
      ),
    }
    set({ board: newBoard, saveStatus: 'unsaved' })
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  setBackgroundColor: (color) => {
    const state = get()
    const newBoard = { ...state.board, backgroundColor: color }
    const updates = pushHistory(state, newBoard)
    set(updates)
    debouncedSave(newBoard, (s) => set({ saveStatus: s }))
  },

  undo: () => {
    const state = get()
    if (state.historyIndex <= 0) return
    const newIndex = state.historyIndex - 1
    const entry = state.history[newIndex]
    set({
      board: entry.board,
      historyIndex: newIndex,
      selectedItemId: null,
      editingItemId: null,
      saveStatus: 'unsaved',
    })
    debouncedSave(entry.board, (s) => set({ saveStatus: s }))
  },

  redo: () => {
    const state = get()
    if (state.historyIndex >= state.history.length - 1) return
    const newIndex = state.historyIndex + 1
    const entry = state.history[newIndex]
    set({
      board: entry.board,
      historyIndex: newIndex,
      selectedItemId: null,
      editingItemId: null,
      saveStatus: 'unsaved',
    })
    debouncedSave(entry.board, (s) => set({ saveStatus: s }))
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  loadFromStorage: async () => {
    set({ isLoading: true })
    try {
      const saved = await loadBoard()
      if (saved) {
        set({
          board: saved,
          history: [{ board: saved }],
          historyIndex: 0,
          saveStatus: 'saved',
          isLoading: false,
        })
      } else {
        set({ isLoading: false })
      }
    } catch (e) {
      console.error('Failed to load board from database:', e)
      set({ isLoading: false })
    }
  },

  triggerSave: () => {
    const board = get().board
    debouncedSave(board, (s) => set({ saveStatus: s }))
  },
}))
