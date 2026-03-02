export type BoardItemType = 'text' | 'image' | 'video'

export interface TextContent {
  html: string
  fontSize: number
  fontFamily: string
  bgColor: string
  textColor: string
}

export interface ImageContent {
  url: string
  storagePath: string | null
  alt: string
  source: 'upload' | 'search'
  attribution: string | null
}

export interface VideoContent {
  url: string
  storagePath: string | null
  embedUrl: string | null
}

export interface BoardItem {
  id: string
  type: BoardItemType
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  rotation: number
  content: TextContent | ImageContent | VideoContent
}

export interface Board {
  id: string
  name: string
  backgroundColor: string
  backgroundImageUrl: string | null
  items: BoardItem[]
}
