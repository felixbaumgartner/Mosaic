# Mosaic — Vision Board PRD

## Context

A personal vision board web app for goal visualization. Upload and freely arrange text, images, and videos on a drag-and-drop canvas. Cloud-backed so it's accessible from any device. Designed to be AI-extensible in the future but ships without AI in v1.

---

## 1. Product Overview

| Field | Detail |
|-------|--------|
| **Name** | Mosaic |
| **Type** | Single-page web app |
| **User** | Single user (you), no auth in v1 |
| **Core idea** | A free-form digital canvas where you pin images, text, and videos to visualize your goals |

---

## 2. Goals & Non-Goals

### Goals
- Provide a single, persistent canvas to collect and arrange inspirational content
- Support three content types: **text**, **images**, **videos**
- Built-in **web image search** to find and add inspirational images directly from the app
- Free-form positioning — drag, drop, resize, and layer items anywhere
- Cloud storage so the board persists across devices and browsers
- Clean, minimal UI that stays out of the way of the content

### Non-Goals (v1)
- Multi-user / collaboration / sharing
- Multiple boards (single board only)
- AI-powered suggestions or generation
- Mobile-native app (responsive web is fine)

---

## 3. User Stories

| # | Story |
|---|-------|
| 1 | As a user, I can **add a text card** to the canvas by clicking an "Add Text" button, typing my text, and placing it on the board |
| 2 | As a user, I can **upload an image** from my device and it appears on the canvas |
| 2b | As a user, I can **search for images** by keyword, browse results in a panel, and click to add any image directly to my canvas |
| 3 | As a user, I can **upload or embed a video** (file upload or paste a YouTube/Vimeo URL) and it appears as a playable element on the canvas |
| 4 | As a user, I can **drag any item** to reposition it freely on the canvas |
| 5 | As a user, I can **resize any item** by dragging its edges or corners |
| 6 | As a user, I can **delete any item** from the canvas |
| 7 | As a user, I can **edit text cards** inline (double-click to edit) |
| 8 | As a user, I can **zoom and pan** the canvas to navigate a large board |
| 9 | As a user, my board **auto-saves** so I never lose work |
| 10 | As a user, I can **set a background** for the board (color or image) |

---

## 4. Content Types

### Text Cards
- Rich text editing (bold, italic, font size, color)
- Customizable background color / transparency
- Optional: font selection from a curated list

### Images
- Upload from device (JPEG, PNG, GIF, WebP)
- Drag-and-drop upload onto canvas
- **Web image search**: search by keyword via a slide-out panel, browse results in a grid, click to add to canvas
  - Powered by Unsplash API (free, high-quality photos) and/or Pexels API (free backup)
  - Search results show thumbnail previews with photographer attribution
  - Clicking a result downloads the image to Supabase Storage and places it on the canvas
- Optional: paste image URL to fetch from web

### Videos
- Upload video files (MP4, WebM) from device
- Embed via URL (YouTube, Vimeo) — renders as an inline player
- Playback controls visible on hover

---

## 5. Canvas Interactions

| Interaction | Behavior |
|-------------|----------|
| **Drag** | Click and drag any item to reposition |
| **Resize** | Drag corner/edge handles to resize, maintains aspect ratio for images/videos (optional override with Shift) |
| **Delete** | Select item → press Delete key or click trash icon |
| **Z-order** | Right-click context menu: "Bring to front" / "Send to back" |
| **Multi-select** | Shift+click or drag-select to move/delete multiple items |
| **Zoom** | Scroll wheel or pinch to zoom in/out |
| **Pan** | Middle-click drag or two-finger drag to pan the canvas |
| **Undo/Redo** | Ctrl+Z / Ctrl+Shift+Z |

---

## 6. Recommended Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Framework** | React + Vite | No SSR needed for a single-user canvas app. Vite is fast and lightweight. |
| **Language** | TypeScript | Type safety for canvas state management |
| **Canvas library** | `react-rnd` (drag + resize) + custom canvas container | Lightweight, well-supported. Alternatives: Konva, Fabric.js (heavier, better if you need drawing tools later) |
| **Zoom/Pan** | `react-zoom-pan-pinch` | Handles canvas navigation out of the box |
| **Rich text** | `tiptap` or `react-contenteditable` | Tiptap for richer editing; contenteditable for simplicity |
| **Styling** | Tailwind CSS | Rapid UI development, utility-first |
| **Backend/DB** | Supabase | Postgres DB + file storage + auth (for future) in one platform. Free tier is generous. |
| **File storage** | Supabase Storage | Store uploaded images and videos. Serves via CDN URLs. |
| **Image search API** | Unsplash API (primary), Pexels API (fallback) | Both free, high-quality stock photos, no cost for personal use |
| **State management** | Zustand | Lightweight, perfect for canvas item state |
| **Deployment** | Vercel | Simple deploy, pairs well with Supabase |

---

## 7. Data Model

### `board` (single row for v1)
```
id: uuid (primary key)
name: string (default: "My Vision Board")
background_color: string (hex, default: "#f5f5f5")
background_image_url: string | null
zoom_level: number (default: 1)
pan_x: number (default: 0)
pan_y: number (default: 0)
created_at: timestamp
updated_at: timestamp
```

### `board_item`
```
id: uuid (primary key)
board_id: uuid (foreign key → board)
type: enum ("text", "image", "video")
x: number (position)
y: number (position)
width: number
height: number
z_index: number
rotation: number (default: 0)
content: jsonb — type-specific payload:
  - text: { html: string, font_family: string, bg_color: string }
  - image: { storage_path: string, url: string, alt: string, source: "upload" | "search", attribution: string | null }
  - video: { storage_path: string | null, url: string, embed_url: string | null }
created_at: timestamp
updated_at: timestamp
```

---

## 8. UI Layout

```
┌─────────────────────────────────────────────┐
│  Mosaic                    [Bg] [Zoom] [⋮]  │  ← Minimal top toolbar
├─────────────────────────────────────────────┤
│                                             │
│            ┌───────────┐                    │
│            │  Image     │    ┌──────┐       │
│            │            │    │ Text │       │
│            └───────────┘    │ Card │       │
│                              └──────┘       │
│       ┌─────────────┐                       │
│       │ Video Player │                       │
│       └─────────────┘                       │
│                                             │  ← Infinite canvas (pan & zoom)
│                                             │
├─────────────────────────────────────────────┤
│  [+ Text]  [+ Image]  [🔍 Search]  [+ Video] │  ← Bottom action bar
└─────────────────────────────────────────────┘
```

### Image Search Panel

When the user clicks "Search", a slide-out panel opens on the right:

```
                              ┌──────────────────┐
                              │ Search Images   ✕ │
                              │ [_______________] │  ← Search input
                              │                   │
                              │ ┌─────┐ ┌─────┐  │
                              │ │ img │ │ img │  │  ← Masonry grid
                              │ └─────┘ │     │  │    of results
                              │ ┌─────┐ └─────┘  │
                              │ │     │ ┌─────┐  │
                              │ │ img │ │ img │  │
                              │ └─────┘ └─────┘  │
                              │                   │
                              │   [Load more...]  │
                              └──────────────────┘
```

- Results load as the user types (debounced 300ms)
- Clicking a result adds it to the center of the current canvas viewport
- Small attribution text (e.g., "Photo by Jane on Unsplash") shown below each thumbnail
- Infinite scroll / "Load more" for pagination

---

## 9. Auto-Save Strategy

- Debounced save: after any change (move, resize, edit, add, delete), wait 1 second of inactivity then persist to Supabase
- Optimistic UI: all changes apply instantly on the client, save happens in background
- Visual indicator: small "Saving..." / "Saved" badge in the toolbar
- On load: fetch board + all items from Supabase, render on canvas

---

## 10. MVP Scope (v1)

**In scope:**
- Single canvas with pan/zoom
- Add/edit/delete text cards (basic rich text)
- Upload and place images
- Search web images (Unsplash/Pexels) and add to canvas
- Upload video files and embed YouTube/Vimeo URLs
- Drag, resize, reorder (z-index) all items
- Auto-save to Supabase
- Board background color picker
- Undo/redo
- Keyboard shortcuts (Delete, Ctrl+Z, Ctrl+Shift+Z)

**Out of scope for v1 (future):**
- Multiple boards
- User authentication
- Sharing / collaboration
- AI suggestions (image/quote recommendations)
- Templates / preset layouts
- Drawing / freehand annotation tools
- Mobile-optimized touch gestures

---

## 11. Future AI Extension Points

The architecture should make it easy to add these later:
- **AI image suggestions**: Given a goal (text card content), suggest relevant stock images via an API
- **AI quote generation**: Generate motivational quotes related to board themes
- **Smart layout**: AI-assisted arrangement of items
- **Vision summary**: AI reads the board and generates a written summary of your goals

---

## 12. Success Criteria

- Canvas feels smooth — dragging, resizing, and zooming should be 60fps
- Board loads in under 2 seconds
- Media uploads complete within 5 seconds for files under 10MB
- All changes persist reliably (no data loss)
- Works well in Chrome and Firefox on desktop
