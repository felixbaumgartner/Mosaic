# Mosaic

A personal vision board web app for goal visualization. Upload and freely arrange text, images, and videos on a drag-and-drop canvas with cloud backup for cross-device access.

## Features

- **Text cards** — Add and edit rich text with customizable fonts, colors, and backgrounds
- **Images** — Upload images or drag-and-drop them onto the canvas
- **Videos** — Embed YouTube/Vimeo links or upload video files directly
- **Drag, resize, and layer** — Freely position and resize items; reorder with bring-to-front/send-to-back
- **Zoom and pan** — Navigate a large 4000x4000 canvas with smooth zoom and pan controls
- **Undo/Redo** — Full history with up to 50 steps (`Ctrl+Z` / `Ctrl+Shift+Z`)
- **Auto-save** — Changes are debounced and saved automatically to Supabase
- **Cross-device sync** — Data stored in the cloud, accessible from any browser

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build | Vite |
| State | Zustand |
| Canvas | react-rnd, react-zoom-pan-pinch |
| Styling | Tailwind CSS 4 |
| Database | Supabase (PostgreSQL + Storage) |
| Icons | lucide-react |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier works)

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Open the **SQL Editor** in your Supabase dashboard
3. Run the contents of `supabase-migration.sql` to create the tables and storage bucket

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your Supabase credentials (found in **Project Settings → API**):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── components/
│   ├── Canvas.tsx        # Main canvas with drag/drop/resize
│   ├── ActionBar.tsx     # Bottom toolbar (add text/image/video)
│   ├── Toolbar.tsx       # Top header with save status
│   ├── VideoModal.tsx    # Modal for video URL/upload
│   └── ContextMenu.tsx   # Right-click menu (layer, duplicate, delete)
├── store/
│   └── boardStore.ts     # Zustand state management
├── lib/
│   ├── supabase.ts       # Supabase client
│   └── persistence.ts    # Save/load logic (DB + file storage)
├── types/
│   └── board.ts          # TypeScript interfaces
├── App.tsx               # Root component
└── main.tsx              # Entry point
```

## Deployment

The app is deployed on Vercel. To deploy your own:

1. Push to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables
4. Deploy

## License

MIT
