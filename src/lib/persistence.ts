import type { Board, BoardItem, ImageContent, VideoContent } from '../types/board'

const STORAGE_KEY = 'mosaic-board'

function fileToDataUrl(blobUrl: string): Promise<string> {
  return fetch(blobUrl)
    .then((r) => r.blob())
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
    )
}

async function serializeItems(items: BoardItem[]): Promise<BoardItem[]> {
  const serialized = await Promise.all(
    items.map(async (item) => {
      if (item.type === 'image') {
        const content = item.content as ImageContent
        if (content.url.startsWith('blob:')) {
          try {
            const dataUrl = await fileToDataUrl(content.url)
            return { ...item, content: { ...content, url: dataUrl } }
          } catch {
            return item
          }
        }
      }
      if (item.type === 'video') {
        const content = item.content as VideoContent
        if (content.url.startsWith('blob:')) {
          try {
            const dataUrl = await fileToDataUrl(content.url)
            return { ...item, content: { ...content, url: dataUrl } }
          } catch {
            return item
          }
        }
      }
      return item
    })
  )
  return serialized
}

export async function saveBoard(board: Board): Promise<void> {
  const serializedItems = await serializeItems(board.items)
  const serializedBoard = { ...board, items: serializedItems }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializedBoard))
  } catch (e) {
    console.warn('Failed to save board to localStorage:', e)
  }
}

export function loadBoard(): Board | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return null
    return JSON.parse(data) as Board
  } catch {
    return null
  }
}
