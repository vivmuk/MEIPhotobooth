# MEI AI Photo Booth 2026 — Complete System Snapshot

> **Snapshot date:** March 12, 2026
> **Git commit:** `fa68c63` (branch `main`)
> **Restore:** `git checkout fa68c63` to return to this exact state.

---

## Table of Contents

1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Tech Stack & Dependencies](#tech-stack--dependencies)
4. [Environment Variables](#environment-variables)
5. [Design System](#design-system)
6. [Typography](#typography)
7. [UI Architecture & Views](#ui-architecture--views)
8. [AI Image Presets & Prompts](#ai-image-presets--prompts)
9. [Secret Easter Egg Preset](#secret-easter-egg-preset)
10. [Custom Prompt Feature](#custom-prompt-feature)
11. [AI Models & Settings](#ai-models--settings)
12. [API Endpoints](#api-endpoints)
13. [Camera & Image Capture](#camera--image-capture)
14. [Download / Share Flow](#download--share-flow)
15. [Animations & Micro-Interactions](#animations--micro-interactions)
16. [Responsive Design](#responsive-design)
17. [Deployment](#deployment)
18. [Full File Contents](#full-file-contents)

---

## Overview

A nautical-themed AI photo booth web app built for the MEI 2026 conference. Users take or upload a photo, choose from 6 creative presets (or write a custom prompt), and the Venice AI API transforms their photo into a styled image. The design is lobster-themed, touch-friendly, and optimized for iPhone/tablet kiosk use.

**Key features:**
- 6 visible presets + 1 hidden "easter egg" preset
- Custom prompt support (users write their own)
- 4 selectable AI models via settings
- Native iOS share sheet for saving photos directly to Photos
- Retake button to re-enter camera without going home
- Fully responsive: portrait phones, landscape tablets, kiosks

---

## Project Structure

```
MEIPhotobooth/
  .env                  # (gitignored) actual API keys
  .env.example          # template for env vars
  .gitignore
  package.json
  package-lock.json
  railway.toml          # Railway deployment config
  server.js             # Express backend (API, presets, models)
  views/
    index.html          # Single-page HTML (all views & modals)
  public/
    styles.css          # All CSS (theme, layout, animations)
    assets/
      app.js            # All client-side JavaScript
```

---

## Tech Stack & Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| `express`  | ^4.21.2 | HTTP server, static file serving, API routes |
| `multer`   | ^2.0.2  | Multipart form parsing for image uploads |
| `dotenv`   | ^17.2.3 | Load `.env` into `process.env` |

**Runtime:** Node.js (ES Modules via `"type": "module"` in package.json)

**Scripts:**
- `npm start` — `node server.js`
- `npm run dev` — `node --watch server.js`

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3100` | Server port |
| `VENICE_API_KEY` | (required) | Venice AI API bearer token |
| `VENICE_IMAGE_EDIT_MODEL` | `qwen-edit` | Default AI model ID |
| `MAX_UPLOAD_MB` | `12` | Max uploaded image size in MB |

---

## Design System

### Color Palette (CSS Custom Properties)

| Variable | Hex | Usage |
|----------|-----|-------|
| `--navy` | `#0B2545` | Primary dark blue (text on light, active card bg) |
| `--navy-deep` | `#061526` | Body background, deepest dark |
| `--ocean` | `#1E6F9F` | Accent blue (active borders, highlights) |
| `--ocean-light` | `#2A8FC4` | Lighter accent blue |
| `--lobster` | `#C7362F` | Primary red (buttons, badges) |
| `--lobster-glow` | `#E84B3A` | Bright red (gradient end for buttons) |
| `--sand` | `#F4E9D8` | Light warm beige (text on dark, backgrounds) |
| `--sand-light` | `#FFF8F0` | Lightest warm white |
| `--seafoam` | `#6FBFB5` | Teal/green accent (tagline, loader) |
| `--seafoam-dim` | `rgba(111,191,181,.25)` | Translucent teal |
| `--white` | `#FFFFFF` | Pure white |
| `--rope` | `#C49A28` | Gold rope texture |
| `--rope-dark` | `#8B6914` | Dark rope stripe |
| `--wood` | `#5C3A1E` | Wood brown (unused but available) |

### Key Gradients

- **Primary button:** `linear-gradient(135deg, var(--lobster), var(--lobster-glow))`
- **Welcome background:** `radial-gradient(ellipse at 50% 20%, #0e3d5e 0%, var(--navy) 40%, var(--navy-deep) 80%)`
- **Preview background:** `linear-gradient(170deg, var(--sand-light) 0%, var(--sand) 60%, #e8dcc8 100%)`
- **Active preset card:** `linear-gradient(145deg, var(--navy), #14416a)`
- **Modal card:** `linear-gradient(155deg, var(--sand-light), var(--sand))`
- **Rope dividers:** `repeating-linear-gradient(105deg, var(--rope) 0px, var(--rope) 4px, var(--rope-dark) 4px, var(--rope-dark) 8px)`

---

## Typography

### Google Fonts Loaded

```
Raleway: 400, 600, 700, 800, 900
Lobster: 400
Playfair Display: 400, 700
Inter: 400, 600, 700, 800
```

### Font Usage

| Element | Font | Weight | Notes |
|---------|------|--------|-------|
| **Body (default)** | `Inter` | 400 | System UI fallback |
| **Homepage title** (`.main-title`) | `Raleway` | 900 | Century Gothic style, uppercase, letter-spacing: 2px |
| **Homepage tagline** (`.tagline`) | `Raleway` | 600 | Italic |
| **Year badge** (`.year-badge`) | `Raleway` | 800 | letter-spacing: 3px |
| **Preview title** (`.pv-title`) | `Lobster` | — | Cursive decorative |
| **Preset labels** (`.preset-label`) | `Playfair Display` | 700 | Serif |
| **Modal headings** (`.modal-heading`) | `Lobster` | — | Cursive decorative |
| **Splash overlay title** | `Playfair Display` | — | Serif |

---

## UI Architecture & Views

The app is a single HTML page with 3 main views (only one visible at a time via `.active` class) and 4 modals.

### Views

1. **Welcome View** (`#welcomeView`) — Landing page
   - Animated lobster mascot (floating)
   - Two spinning dashed rings behind the lobster
   - Title: "MEI AI Photo Booth" / "2026" badge
   - Tagline: "Capture your crew in legendary style"
   - Animated buoys (bobbing)
   - Rope dividers (gold striped texture)
   - Two stacked buttons: "Take Photo" (primary) and "Upload Photo" (secondary)
   - 3 SVG wave layers animating at the bottom

2. **Camera View** (`#cameraView`) — Full-screen camera
   - Full-bleed `<video>` element (`object-fit: cover`)
   - Translucent overlay with controls:
     - Top bar: Home button (🏠), Flip camera button (🔄)
     - Bottom center: Upload button (📁), Shutter button (white ring/dot)
   - Landscape mode: controls shift to the right side (thumb area)

3. **Preview View** (`#previewView`) — Photo + presets + actions
   - Header: Home (🏠) | "Choose Your Adventure" | Settings (⚙️)
   - Photo area: full image displayed with `object-fit: contain` (never crops)
   - Splash/loading overlay with spinning lobster and wave loader
   - Preset grid: 3 columns x 2 rows (6 cards)
   - Action row: Retake (📷) | Custom (🪄) | Save & Share (⬇)
   - Status text at bottom
   - Secret lobster icon (bottom-right, subtle)

### Modals

1. **Consent Modal** (`#consentModal`) — Camera permission prompt
   - Emoji: 📷, heading: "Permission to Board"
   - Buttons: "Not Now" (ghost) | "Let's Go!" (primary)

2. **Team Name Modal** (`#teamModal`) — For "Team Banner" preset
   - Emoji: 🚩, heading: "Name Your Crew"
   - Text input (max 30 chars)
   - Buttons: "Cancel" | "Raise the Banner!"

3. **Custom Prompt Modal** (`#promptModal`) — User-written prompt
   - Emoji: 🪄, heading: "Your Prompt"
   - Textarea (max 500 chars, 3 rows)
   - Buttons: "Cancel" | "Generate!"

4. **Settings Modal** (`#settingsModal`) — AI model picker
   - Emoji: ⚙️, heading: "Settings"
   - Radio-style list of models (dot + name + price)
   - Button: "Done"

### Modal Design Pattern

All modals share:
- Full-screen backdrop with blur (`rgba(6,21,38,.7)` + `backdrop-filter: blur(4px)`)
- Centered card with sand gradient, rounded corners (22px), rope dividers top/bottom
- Large emoji at top, Lobster-font heading, subtitle text

---

## AI Image Presets & Prompts

There are 7 presets total (6 visible + 1 secret). The `ai_future` preset is filtered out of `/api/config`.

### Preset 1: Lobster Dock

- **Key:** `lobster_dock`
- **Label:** "Lobster Dock"
- **Icon:** 🦞
- **Prompt:**
  ```
  Photo of the person on a New England lobster dock at golden hour. Fun cartoon
  lobsters in the background — peeking from traps, waving claws, wearing tiny
  captain hats. Lobster traps, harbor boats, warm cinematic lighting, vibrant colors.
  ```

### Preset 2: Watercolor Boston

- **Key:** `watercolor_boston`
- **Label:** "Watercolor Boston"
- **Icon:** 🎨
- **Prompt:**
  ```
  Watercolor painting of the person with the Boston skyline behind them — Zakim
  Bridge, Custom House Tower, harbor sailboats. Soft pastel watercolor brush strokes,
  warm amber sunset, dreamy atmosphere, smiling warmly.
  ```

### Preset 3: Caricature

- **Key:** `hand_caricature`
- **Label:** "Caricature"
- **Icon:** ✏️
- **Prompt:**
  ```
  Hand-painted caricature of the person with playful exaggerated proportions. New
  England lobster harbor background, fishing boats, lobster traps, colorful buoys.
  Bright cheerful colors, fun expression, smiling brightly.
  ```

### Preset 4: Movie Poster

- **Key:** `hollywood_poster`
- **Label:** "Movie Poster"
- **Icon:** 🎬
- **Prompt:**
  ```
  Dramatic Hollywood movie poster of the person. Cinematic lighting, bold colors,
  shallow depth of field, heroic pose. Title 'MEI 2026' in bold cinematic metallic
  lettering at the bottom. Film grain, dramatic sky, lens flare.
  ```

### Preset 5: Pixar 3D

- **Key:** `pixar_3d`
- **Label:** "Pixar 3D"
- **Icon:** 🧸
- **Prompt:**
  ```
  Pixar-style 3D animated cartoon character version of the person. Smooth stylized
  skin, large expressive eyes, vibrant colors, Pixar studio lighting, playful
  colorful background, cheerful expression.
  ```

### Preset 6: Team Banner

- **Key:** `team_banner`
- **Label:** "Team Banner"
- **Icon:** 🚩
- **Prompt:**
  ```
  The person with a large maritime banner behind them showing '{{TEAM_NAME}}' in
  gold nautical lettering on a navy ribbon, 'MEI 2026' below. Clean event
  photography, warm lighting, no extra people.
  ```
- **Special behavior:** Tapping this preset opens the Team Name modal first. `{{TEAM_NAME}}` is replaced server-side with the entered name (defaults to "YOUR TEAM").

---

## Secret Easter Egg Preset

- **Key:** `ai_future`
- **Label:** "AI Future"
- **Icon:** 🤖
- **Trigger:** Single-click a small 🦞 icon in the bottom-right corner of the preview screen (16px, opacity 0.25, hover to 0.5)
- **Prompt:**
  ```
  The person in a futuristic cyberpunk coastal city. Neon buildings, robotic lobster
  drones flying overhead, neon reflections on wet streets. Glowing neon sign reads
  'Made with ❤️ by Medical AI'.
  ```
- **Behavior:** On click, the lobster icon scales up to 2x briefly, `selectedPreset` is set to `ai_future`, and if a photo is loaded it immediately generates.
- **Not listed** in `/api/config` — hidden from the preset grid.

---

## Custom Prompt Feature

- **Trigger:** "🪄 Custom" button in the actions row on the preview screen
- **Opens:** Custom Prompt Modal with a textarea (max 500 chars)
- **Server handling:** When `preset === "custom"` and `customPrompt` is provided, the server uses the raw user prompt (truncated to 1500 chars) instead of looking up a preset.
- **Enter key** submits (Shift+Enter for newlines).

---

## AI Models & Settings

### Available Models (exposed via `/api/config`)

| Model ID | Display Name | Price | Supported Ratios |
|----------|-------------|-------|-----------------|
| `qwen-edit` | Qwen Edit | $0.04 | auto, 1:1, 3:2, 16:9, 21:9, 9:16, 2:3, 3:4, 4:5 |
| `grok-imagine-edit` | Grok Imagine | $0.04 | auto, 1:1, 3:2, 16:9, 21:9, 9:16, 2:3, 3:4, 4:5 |
| `nano-banana-2-edit` | Nano Banana 2 | $0.10 | auto, 1:1, 3:2, 16:9, 21:9, 9:16, 2:3, 3:4, 4:5 |
| `nano-banana-pro-edit` | Nano Banana Pro | $0.18 | auto, 1:1, 3:2, 16:9, 21:9, 9:16, 2:3, 3:4, 4:5 |

### Default Model

`qwen-edit` (Qwen Edit, $0.04/image)

### Aspect Ratio Logic

- Client sends `4:5` (portrait) or `16:9` (landscape) based on `window.innerHeight > window.innerWidth`
- Server validates the ratio against the model's supported list
- Fallback chain: `4:5` → `3:4` → `auto` → `1:1` → first in model's list

### Settings UI

- Accessed via ⚙️ button in preview header
- Radio-style model list with dot indicators
- Shows model name + price per image
- Selection persists for the session (client-side state)

---

## API Endpoints

### `GET /health`
Returns `{ ok: true, service: "mei-photobooth" }`

### `GET /api/config`
Returns presets (excluding `ai_future`), models list, and `defaultModel`.

```json
{
  "presets": [
    { "key": "lobster_dock", "label": "Lobster Dock", "icon": "🦞" },
    ...
  ],
  "models": [
    { "id": "qwen-edit", "name": "Qwen Edit", "price": 0.04 },
    ...
  ],
  "defaultModel": "qwen-edit"
}
```

### `POST /api/edit`
Multipart form data:
- `image` — JPEG/PNG file
- `preset` — preset key string (e.g. `lobster_dock`, `custom`)
- `modelId` — model ID string
- `teamName` — (optional) for team_banner preset
- `customPrompt` — (optional) for custom preset
- `aspectRatio` — e.g. `4:5` or `16:9`

**Response:**
```json
{
  "imageBase64": "data:image/png;base64,…",
  "presetUsed": "lobster_dock"
}
```

**Venice AI call:** `POST https://api.venice.ai/api/v1/image/edit` with JSON body containing base64 image, prompt, modelId, aspect_ratio.

### `GET /`
Serves `views/index.html`.

---

## Camera & Image Capture

- **getUserMedia:** `{ facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }`
- **iOS compatibility:** `playsinline`, `webkit-playsinline` attributes, explicit `video.play()` call
- **Capture:** Draws video frame to hidden `<canvas>`, exports as JPEG (quality 0.92), converts data URL to Blob
- **Upload:** FileReader converts to data URL, file used as source blob directly
- **Flip camera:** Toggles between `"user"` and `"environment"` facing mode

---

## Download / Share Flow

The "Save & Share" button uses a progressive approach:

1. **First try:** iOS/Android native share sheet via `navigator.share({ files })` — lets users "Save Image" to Photos or send via Messages/WhatsApp/AirDrop
2. **Fallback (desktop):** Standard `<a download>` with `URL.createObjectURL`
3. **Error fallback:** Direct data URL download link

If the user cancels the share sheet, status shows "Share canceled."

---

## Animations & Micro-Interactions

| Animation | Element | Details |
|-----------|---------|---------|
| `wave-drift` | 3 SVG wave layers | Horizontal translation, alternating directions, 7-12s |
| `ring-spin` | Hero rings | 360° rotation, 25s/35s, opposite directions |
| `lobster-float` | Hero lobster emoji | Vertical bobbing + slight rotation, 3.5s |
| `buoy-bob` | Buoy dots | Vertical + rotation oscillation, 3s, staggered delays |
| `spin-lobster` | Loading spinner | Wobble rotation + scale, 1.2s |
| `loader-wave` | Wave loader bars | Height oscillation, 0.8s, staggered |
| `fadeIn` | Modals & splash | Opacity 0→1, 0.2-0.25s |
| Button hover | All `.btn` | translateY(-1px), shadow increase |
| Button active | All `.btn` | scale(0.97) |
| Preset card hover | `.preset-card` | translateY(-2px), shadow increase, border color change |
| Secret lobster click | `.secret-lobster` | Scale to 2x, opacity to 1, revert after 600ms |
| Shutter press | `.shutter-dot` | Background changes to lobster red |

---

## Responsive Design

### Breakpoints

| Query | Target |
|-------|--------|
| `max-width: 600px` | Small phones |
| `601px–900px` | Large phones / small tablets |
| `min-width: 901px` | Tablets |
| `min-width: 1024px` and `min-height: 700px` | Kiosk / large tablet |
| `max-height: 500px` | Landscape phone |
| `orientation: landscape` and `max-height: 600px` | Landscape phone camera |
| `orientation: landscape` and `min-height: 601px` | Landscape tablet camera |

### Key Responsive Behaviors

- **Camera landscape:** Controls move to right side (column layout) for thumb access
- **Phone portrait:** Tighter padding, smaller preset icons/labels, smaller buttons
- **Landscape phone home:** Lobster shrinks, buoys hide, spacing compressed
- **Tablet/kiosk:** Larger preset cards, bigger fonts

### iOS Safe Areas

- Camera overlay uses `max(12px, env(safe-area-inset-*))` for all edges
- Welcome view bottom padding uses `max(24px, env(safe-area-inset-bottom))`
- Viewport meta: `viewport-fit=cover`

---

## Deployment

### Railway (railway.toml)

```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "npm start"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

### Steps to Deploy

1. Push to a git repo
2. Connect to Railway (or any Node.js host)
3. Set environment variables: `VENICE_API_KEY`, `PORT` (optional)
4. Deploy — `npm start` runs `node server.js`

---

## Full File Contents

All source files are included below so this document is fully self-contained.

---

### `package.json`

```json
{
  "name": "mei-photobooth",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "dependencies": {
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "multer": "^2.0.2"
  }
}
```

---

### `.env.example`

```
PORT=3100
VENICE_API_KEY=your_venice_api_key
VENICE_IMAGE_EDIT_MODEL=grok-imagine-edit
VENICE_LANDING_ART_MODEL=nano-banana-2
MAX_UPLOAD_MB=12
PUBLIC_BASE_URL=
```

---

### `.gitignore`

```
node_modules/
.env
.DS_Store
```

---

### `railway.toml`

```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "npm start"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10
```

---

### `server.js`

```javascript
import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT || 3100);

const DEFAULT_MODEL = process.env.VENICE_IMAGE_EDIT_MODEL || "qwen-edit";

const MODELS = {
  "qwen-edit":            { name: "Qwen Edit",        price: 0.04, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "grok-imagine-edit":    { name: "Grok Imagine",     price: 0.04, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "nano-banana-2-edit":   { name: "Nano Banana 2",    price: 0.10, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
  "nano-banana-pro-edit": { name: "Nano Banana Pro",   price: 0.18, ratios: ["auto","1:1","3:2","16:9","21:9","9:16","2:3","3:4","4:5"] },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: (Number(process.env.MAX_UPLOAD_MB || 12) || 12) * 1024 * 1024,
  },
});

const PRESETS = {
  lobster_dock: {
    label: "Lobster Dock",
    icon: "🦞",
    prompt: "Photo of the person on a New England lobster dock at golden hour. Fun cartoon lobsters in the background — peeking from traps, waving claws, wearing tiny captain hats. Lobster traps, harbor boats, warm cinematic lighting, vibrant colors.",
  },
  watercolor_boston: {
    label: "Watercolor Boston",
    icon: "🎨",
    prompt: "Watercolor painting of the person with the Boston skyline behind them — Zakim Bridge, Custom House Tower, harbor sailboats. Soft pastel watercolor brush strokes, warm amber sunset, dreamy atmosphere, smiling warmly.",
  },
  hand_caricature: {
    label: "Caricature",
    icon: "✏️",
    prompt: "Hand-painted caricature of the person with playful exaggerated proportions. New England lobster harbor background, fishing boats, lobster traps, colorful buoys. Bright cheerful colors, fun expression, smiling brightly.",
  },
  hollywood_poster: {
    label: "Movie Poster",
    icon: "🎬",
    prompt: "Dramatic Hollywood movie poster of the person. Cinematic lighting, bold colors, shallow depth of field, heroic pose. Title 'MEI 2026' in bold cinematic metallic lettering at the bottom. Film grain, dramatic sky, lens flare.",
  },
  pixar_3d: {
    label: "Pixar 3D",
    icon: "🧸",
    prompt: "Pixar-style 3D animated cartoon character version of the person. Smooth stylized skin, large expressive eyes, vibrant colors, Pixar studio lighting, playful colorful background, cheerful expression.",
  },
  team_banner: {
    label: "Team Banner",
    icon: "🚩",
    prompt: "The person with a large maritime banner behind them showing '{{TEAM_NAME}}' in gold nautical lettering on a navy ribbon, 'MEI 2026' below. Clean event photography, warm lighting, no extra people.",
  },
  ai_future: {
    label: "AI Future",
    icon: "🤖",
    prompt: "The person in a futuristic cyberpunk coastal city. Neon buildings, robotic lobster drones flying overhead, neon reflections on wet streets. Glowing neon sign reads 'Made with ❤️ by Medical AI'.",
  },
};

function getSafeAspectRatio(requested, modelId) {
  const model = MODELS[modelId];
  if (!model) return "auto";
  if (model.ratios.includes(requested)) return requested;
  const fallbacks = ["4:5", "3:4", "auto", "1:1"];
  return fallbacks.find((r) => model.ratios.includes(r)) || model.ratios[0];
}

function buildPrompt({ presetKey, teamName = "", customPrompt = "" }) {
  if (presetKey === "custom" && customPrompt) {
    return customPrompt.slice(0, 1500);
  }
  const preset = PRESETS[presetKey];
  if (!preset) return "Transform this photo with a fun nautical coastal theme.";
  const finalTeamName = String(teamName || "").trim() || "YOUR TEAM";
  return preset.prompt.replaceAll("{{TEAM_NAME}}", finalTeamName);
}

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "mei-photobooth" });
});

app.get("/api/config", (_req, res) => {
  const publicPresets = Object.entries(PRESETS)
    .filter(([key]) => key !== "ai_future")
    .map(([key, value]) => ({
      key,
      label: value.label,
      icon: value.icon,
    }));

  const models = Object.entries(MODELS).map(([id, m]) => ({
    id,
    name: m.name,
    price: m.price,
  }));

  res.json({
    presets: publicPresets,
    models,
    defaultModel: DEFAULT_MODEL,
  });
});

app.post("/api/edit", upload.single("image"), async (req, res) => {
  try {
    const apiKey = process.env.VENICE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "VENICE_API_KEY missing on server" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const presetKey = String(req.body.preset || "lobster_dock");
    const teamName = String(req.body.teamName || "");
    const customPrompt = String(req.body.customPrompt || "");
    const requestedRatio = String(req.body.aspectRatio || "auto");
    const requestedModel = String(req.body.modelId || DEFAULT_MODEL);
    const modelId = MODELS[requestedModel] ? requestedModel : DEFAULT_MODEL;
    const aspectRatio = getSafeAspectRatio(requestedRatio, modelId);

    const prompt = buildPrompt({ presetKey, teamName, customPrompt });

    const payload = {
      image: req.file.buffer.toString("base64"),
      prompt,
      modelId,
      aspect_ratio: aspectRatio,
    };

    const veniceResp = await fetch("https://api.venice.ai/api/v1/image/edit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!veniceResp.ok) {
      const text = await veniceResp.text();
      return res.status(veniceResp.status).json({
        error: "Venice edit request failed",
        details: text.slice(0, 500),
      });
    }

    const arrBuf = await veniceResp.arrayBuffer();
    const base64 = Buffer.from(arrBuf).toString("base64");

    return res.json({
      imageBase64: `data:image/png;base64,${base64}`,
      presetUsed: presetKey,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Unexpected server error",
      details: err instanceof Error ? err.message : "unknown",
    });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "views/index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`🦞 MEI Photo Booth listening on :${port}`);
});
```

---

### `views/index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>MEI AI Photo Booth 2026</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Raleway:wght@400;600;700;800;900&family=Lobster&family=Playfair+Display:wght@400;700&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <main class="app-root" id="appRoot">

    <!-- WELCOME VIEW -->
    <section id="welcomeView" class="view active welcome-view">
      <div class="ocean-bg">
        <svg class="wave wave-back" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,160 C320,230 640,90 960,160 C1280,230 1440,130 1440,130 L1440,320 L0,320Z"/>
        </svg>
        <svg class="wave wave-mid" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,200 C240,270 480,130 720,200 C960,270 1200,150 1440,200 L1440,320 L0,320Z"/>
        </svg>
        <svg class="wave wave-front" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,250 C360,290 720,210 1080,260 C1260,275 1440,250 1440,250 L1440,320 L0,320Z"/>
        </svg>
      </div>

      <div class="welcome-content">
        <div class="rope-divider"></div>
        <div class="hero-lobster-wrap">
          <div class="hero-ring"></div>
          <div class="hero-ring hero-ring-2"></div>
          <div class="hero-lobster" aria-hidden="true">🦞</div>
        </div>
        <h1 class="main-title">MEI AI Photo Booth</h1>
        <div class="year-badge">2026</div>
        <p class="tagline">Capture your crew in legendary style</p>
        <div class="buoy-row" aria-hidden="true">
          <span class="buoy buoy-red"></span>
          <span class="buoy buoy-white"></span>
          <span class="buoy buoy-red"></span>
        </div>
        <div class="action-buttons">
          <button id="startBtn" class="btn btn-primary btn-lg btn-full">
            <span class="btn-icon">📸</span> Take Photo
          </button>
          <label class="btn btn-secondary btn-lg btn-full">
            <span class="btn-icon">📁</span> Upload Photo
            <input id="uploadFromWelcome" type="file" accept="image/*" hidden />
          </label>
        </div>
        <div class="rope-divider"></div>
      </div>
    </section>

    <!-- CAMERA VIEW -->
    <section id="cameraView" class="view camera-view">
      <video id="video" autoplay playsinline webkit-playsinline muted></video>
      <canvas id="captureCanvas" style="display:none"></canvas>
      <img id="previewImg" alt="preview" style="display:none" />
      <div class="cam-overlay">
        <div class="cam-top-bar">
          <button id="homeBtn" class="btn-round cam-btn" title="Back to Home">🏠</button>
          <button id="flipBtn" class="btn-round cam-btn" title="Flip Camera">🔄</button>
        </div>
        <div class="cam-controls">
          <label class="cam-upload-btn">
            📁
            <input id="uploadInput" type="file" accept="image/*" hidden />
          </label>
          <button id="captureBtn" class="shutter-btn" disabled aria-label="Take Photo">
            <span class="shutter-ring"><span class="shutter-dot"></span></span>
          </button>
          <div class="cam-spacer"></div>
        </div>
      </div>
    </section>

    <!-- PREVIEW VIEW -->
    <section id="previewView" class="view preview-view">
      <div class="pv-layout">
        <div class="pv-header">
          <button id="previewHomeBtn" class="btn-round" title="Back to Home">🏠</button>
          <h2 class="pv-title">Choose Your Adventure</h2>
          <button id="settingsBtn" class="btn-round" title="Settings">⚙️</button>
        </div>
        <div class="pv-photo">
          <div class="photo-frame">
            <img id="resultImg" alt="Your photo" />
            <div id="splashOverlay" class="splash-overlay hidden">
              <div class="splash-inner">
                <div class="lobster-spinner">🦞</div>
                <h3 id="splashTitle">Cooking up the magic…</h3>
                <p id="splashMessage">Our lobster artists are painting your scene</p>
                <div class="wave-loader"><span></span><span></span><span></span></div>
              </div>
            </div>
          </div>
        </div>
        <div class="pv-presets">
          <div class="presets-grid" id="presetGrid"></div>
        </div>
        <div class="pv-actions">
          <button id="retakeBtn" class="btn btn-retake">📷 Retake</button>
          <button id="customPromptBtn" class="btn btn-retake">🪄 Custom</button>
          <button id="downloadBtn" class="btn btn-download">⬇ Save &amp; Share</button>
        </div>
        <div id="status" class="status-text">Ready · Choose a style above</div>
        <span id="secretLobster" class="secret-lobster" title="">🦞</span>
      </div>
    </section>

    <!-- TEAM NAME MODAL -->
    <section id="teamModal" class="modal hidden">
      <div class="modal-backdrop"></div>
      <div class="modal-card">
        <div class="modal-rope"></div>
        <div class="modal-emoji">🚩</div>
        <h3 class="modal-heading">Name Your Crew</h3>
        <p class="modal-sub">Enter your team name</p>
        <div class="modal-input-wrap">
          <input id="teamNameInput" type="text" placeholder="Team name…" maxlength="30" autocomplete="off" />
        </div>
        <div class="modal-btns">
          <button id="cancelTeamBtn" class="btn btn-ghost">Cancel</button>
          <button id="confirmTeamBtn" class="btn btn-primary">Raise the Banner!</button>
        </div>
        <div class="modal-rope"></div>
      </div>
    </section>

    <!-- CUSTOM PROMPT MODAL -->
    <section id="promptModal" class="modal hidden">
      <div class="modal-backdrop"></div>
      <div class="modal-card">
        <div class="modal-rope"></div>
        <div class="modal-emoji">🪄</div>
        <h3 class="modal-heading">Your Prompt</h3>
        <p class="modal-sub">Describe how you want your photo to look</p>
        <div class="modal-textarea-wrap">
          <textarea id="customPromptInput" placeholder="e.g. On a tropical beach at sunset with palm trees…" maxlength="500" rows="3"></textarea>
        </div>
        <div class="modal-btns">
          <button id="cancelPromptBtn" class="btn btn-ghost">Cancel</button>
          <button id="submitPromptBtn" class="btn btn-primary">Generate!</button>
        </div>
        <div class="modal-rope"></div>
      </div>
    </section>

    <!-- SETTINGS MODAL -->
    <section id="settingsModal" class="modal hidden">
      <div class="modal-backdrop"></div>
      <div class="modal-card settings-card">
        <div class="modal-rope"></div>
        <div class="modal-emoji">⚙️</div>
        <h3 class="modal-heading">Settings</h3>
        <p class="modal-sub">Choose your AI engine</p>
        <div id="modelList" class="model-list"></div>
        <div class="modal-btns">
          <button id="closeSettingsBtn" class="btn btn-primary">Done</button>
        </div>
        <div class="modal-rope"></div>
      </div>
    </section>

    <!-- CONSENT MODAL -->
    <section id="consentModal" class="modal hidden">
      <div class="modal-backdrop"></div>
      <div class="modal-card">
        <div class="modal-rope"></div>
        <div class="modal-emoji">📷</div>
        <h3 class="modal-heading">Permission to Board</h3>
        <p class="modal-sub">This photo booth needs camera access to take pictures. You can also upload from your gallery.</p>
        <div class="modal-btns">
          <button id="cancelConsentBtn" class="btn btn-ghost">Not Now</button>
          <button id="agreeConsentBtn" class="btn btn-primary">Let's Go!</button>
        </div>
        <div class="modal-rope"></div>
      </div>
    </section>

  </main>
  <script src="/assets/app.js"></script>
</body>
</html>
```

---

### `public/styles.css`

*(Full contents — 536 lines)*

See the actual file for the complete CSS. Key sections:

- **CSS Variables** (lines 1-20)
- **Reset & Layout** (lines 22-32)
- **Welcome View** (lines 34-139) — waves, lobster hero, title, buoys, buttons
- **Camera View** (lines 141-212) — full-screen video, overlay controls, landscape
- **Preview View** (lines 214-352) — layout, photo frame, splash, presets, actions, secret lobster
- **Modals** (lines 354-433) — backdrop, card, rope, inputs, textarea, model picker
- **Buttons** (lines 435-473) — primary, secondary, ghost, round
- **Responsive** (lines 475-535) — phone, tablet, landscape, kiosk breakpoints

---

### `public/assets/app.js`

*(Full contents — 459 lines)*

See the actual file for the complete JavaScript. Key sections:

- **DOM References** (lines 1-51)
- **State Variables** (lines 53-60) — stream, sourceBlob, selectedPreset, selectedModel, etc.
- **Splash Messages** (lines 62-67)
- **View Management** (lines 69-82) — show(), goHome()
- **Preset Rendering & Handling** (lines 84-117)
- **Settings / Model Picker** (lines 119-142)
- **Custom Prompt** (lines 144-168)
- **Config Loading** (lines 170-189)
- **Camera** (lines 191-224) — enable, stop, flip
- **Capture & Upload** (lines 226-267)
- **AI Style Application** (lines 269-332) — applyStyle(), applyStyleWithCustomPrompt()
- **Download / Share** (lines 334-373) — native share sheet with fallbacks
- **Secret Easter Egg** (lines 375-388)
- **Retake** (lines 390-394)
- **Event Bindings** (lines 396-456)
- **Init** (line 459)

---

## How to Restore This Exact State

```bash
git checkout fa68c63
```

Or create a branch from it:

```bash
git checkout -b snapshot-2026-03-12 fa68c63
```
