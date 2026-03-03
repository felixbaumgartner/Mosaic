import type { Board, BoardItem, ImageContent, VideoContent } from '../types/board'
import { supabase } from './supabase'

const MEDIA_BUCKET = 'media'

/** Upload a blob/data URL to Supabase Storage and return the public URL */
async function uploadMedia(itemId: string, url: string): Promise<string> {
  let blob: Blob

  if (url.startsWith('blob:')) {
    const response = await fetch(url)
    blob = await response.blob()
  } else if (url.startsWith('data:')) {
    const [header, base64] = url.split(',')
    const mime = header.match(/:(.*?);/)?.[1] ?? 'application/octet-stream'
    const bytes = atob(base64)
    const buffer = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) {
      buffer[i] = bytes.charCodeAt(i)
    }
    blob = new Blob([buffer], { type: mime })
  } else {
    // Already a remote URL, no upload needed
    return url
  }

  const ext = blob.type.split('/')[1]?.split(';')[0] ?? 'bin'
  const path = `${itemId}.${ext}`

  // Upsert: remove old file first (ignore errors if it doesn't exist)
  await supabase.storage.from(MEDIA_BUCKET).remove([path])

  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, blob, { contentType: blob.type, upsert: true })

  if (error) throw error

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  // Append cache-buster to avoid stale CDN responses after re-uploads
  return `${data.publicUrl}?t=${Date.now()}`
}

/** Delete a media file from Supabase Storage */
async function deleteMedia(itemId: string): Promise<void> {
  // We don't know the exact extension, so list and delete matching files
  const { data: files } = await supabase.storage.from(MEDIA_BUCKET).list('', {
    search: itemId,
  })
  if (files && files.length > 0) {
    const paths = files.filter((f) => f.name.startsWith(itemId)).map((f) => f.name)
    if (paths.length > 0) {
      await supabase.storage.from(MEDIA_BUCKET).remove(paths)
    }
  }
}

/** Check if a URL is a local blob or data URL that needs uploading */
function isLocalUrl(url: string): boolean {
  return url.startsWith('blob:') || url.startsWith('data:')
}

function getMediaUrl(item: BoardItem): string | null {
  if (item.type === 'image') return (item.content as ImageContent).url
  if (item.type === 'video') return (item.content as VideoContent).url
  return null
}

export async function saveBoard(board: Board): Promise<void> {
  // 1. Upsert the board record
  const { error: boardError } = await supabase.from('boards').upsert({
    id: board.id,
    name: board.name,
    background_color: board.backgroundColor,
    background_image_url: board.backgroundImageUrl,
  })
  if (boardError) throw boardError

  // 2. Get existing items to detect deletions
  const { data: existingItems } = await supabase
    .from('board_items')
    .select('id')
    .eq('board_id', board.id)

  const currentIds = new Set(board.items.map((i) => i.id))
  const deletedIds = (existingItems ?? [])
    .map((r) => r.id as string)
    .filter((id) => !currentIds.has(id))

  // 3. Delete removed items and their media
  if (deletedIds.length > 0) {
    await supabase.from('board_items').delete().in('id', deletedIds)
    await Promise.all(deletedIds.map((id) => deleteMedia(id)))
  }

  // 4. Upsert all current items, uploading local media
  for (const item of board.items) {
    const mediaUrl = getMediaUrl(item)
    let content = item.content

    if (mediaUrl && isLocalUrl(mediaUrl)) {
      try {
        const publicUrl = await uploadMedia(item.id, mediaUrl)
        content = { ...content }
        if (item.type === 'image') {
          ;(content as ImageContent).url = publicUrl
        } else if (item.type === 'video') {
          ;(content as VideoContent).url = publicUrl
        }
      } catch (e) {
        console.warn(`Failed to upload media for item ${item.id}:`, e)
      }
    }

    const { error: itemError } = await supabase.from('board_items').upsert({
      id: item.id,
      board_id: board.id,
      type: item.type,
      x: item.x,
      y: item.y,
      width: item.width,
      height: item.height,
      z_index: item.zIndex,
      rotation: item.rotation,
      content: content,
    })
    if (itemError) throw itemError
  }
}

export async function loadBoard(): Promise<Board | null> {
  // Load the first board (single-board app for now)
  const { data: boards, error: boardError } = await supabase
    .from('boards')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(1)

  if (boardError) throw boardError
  if (!boards || boards.length === 0) {
    return migrateFromLocalStorage()
  }

  const boardRecord = boards[0]

  const { data: itemRecords, error: itemsError } = await supabase
    .from('board_items')
    .select('*')
    .eq('board_id', boardRecord.id)

  if (itemsError) throw itemsError

  const items: BoardItem[] = (itemRecords ?? []).map((r) => ({
    id: r.id,
    type: r.type,
    x: r.x,
    y: r.y,
    width: r.width,
    height: r.height,
    zIndex: r.z_index,
    rotation: r.rotation,
    content: r.content,
  }))

  return {
    id: boardRecord.id,
    name: boardRecord.name,
    backgroundColor: boardRecord.background_color,
    backgroundImageUrl: boardRecord.background_image_url,
    items,
  }
}

/** One-time migration from localStorage to Supabase */
async function migrateFromLocalStorage(): Promise<Board | null> {
  const LEGACY_KEY = 'mosaic-board'
  try {
    const data = localStorage.getItem(LEGACY_KEY)
    if (!data) return null

    const board = JSON.parse(data) as Board
    await saveBoard(board)
    localStorage.removeItem(LEGACY_KEY)

    return loadBoard()
  } catch {
    return null
  }
}
