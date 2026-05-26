# Handoff: Followgram — Full Visual Redesign

## Overview

Complete dark-first hi-fi redesign of the Followgram Instagram follower analytics app. The redesign covers three screens: an animated upload screen, a loading state, and a data-dense analytics dashboard.

## About the Design Files

The files in this bundle are **HTML design prototypes** — high-fidelity interactive mocks that show the intended look, layout, and behavior. They are **not production code** to ship directly.

Your task is to **recreate these designs inside the existing Followgram codebase** (React 19 + TypeScript + Vite + Tailwind CSS v4 + Shadcn UI). Use the existing component primitives (`Button`, `Card`, `Input`) where applicable, and create new components where the design calls for it. All design tokens should map to or extend the existing `src/index.css` CSS variable system.

## Fidelity

**High-fidelity.** Colors, typography, spacing, component structure, animations, and copy are all final. Implement pixel-closely — the mocks are the spec.

---

## Design Tokens

### Color Palette (add to `src/index.css` `:root .dark`)

```css
/* These are the dark-mode tokens used throughout the redesign */
--bg-base:       oklch(8%   0.012 265);   /* page background */
--bg-raised:     oklch(11.5% 0.012 265);  /* card/panel surfaces */
--bg-surface:    oklch(15%  0.013 265);   /* hover states */
--border:        oklch(22%  0.014 265);   /* all borders */
--text-primary:  oklch(95%  0.005 265);   /* headings, data */
--text-muted:    oklch(60%  0.012 265);   /* secondary labels */
--text-faint:    oklch(40%  0.010 265);   /* placeholder, timestamps */

/* Accent colors */
--accent-violet: oklch(68%  0.22  290);   /* primary CTA, tabs, counters */
--accent-amber:  oklch(75%  0.18   85);   /* following data, chart */
--accent-emerald:oklch(70%  0.16  155);   /* mutuals */
--accent-rose:   oklch(65%  0.20   20);   /* not-following-back, danger */
```

### Typography

| Role | Font | Size | Weight | Notes |
|------|------|------|--------|-------|
| Body / UI | DM Sans | 12–15px | 400–600 | Google Fonts |
| Numbers / data | JetBrains Mono | 10–30px | 400–700 | Google Fonts |
| Wordmark | JetBrains Mono | 12px | 400 | `letter-spacing: 0.15em; text-transform: lowercase` |

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
```

### Spacing / Radii

- Page content max-width: `1080px`, centered, horizontal padding `20px`
- Card border-radius: `14px`; buttons `8px`; small elements `6px`
- Component gap: `22px`; inner card padding: `16–20px`

---

## Screen 1 — Upload Screen

**Route/component:** `src/components/UploadStep.tsx` (replace existing)

### Aurora Background

The full-page background is a living **2D canvas aurora** rendered behind all content. Implement as a `<canvas>` element with `position: fixed; inset: 0; z-index: 0; pointer-events: none` and drive it with `requestAnimationFrame`.

**Canvas animation algorithm:**

```typescript
// 4 horizontal curtain bands (linear gradients, animated vertically)
const BANDS = [
  { y: 0.38, h: 0.16, col: [0, 225, 85],  sp: 0.00024, amp: 0.055, ph: 0.0 },
  { y: 0.60, h: 0.13, col: [0, 165, 225], sp: 0.00020, amp: 0.045, ph: 2.1 },
  { y: 0.22, h: 0.11, col: [115, 0, 248], sp: 0.00030, amp: 0.038, ph: 4.2 },
  { y: 0.76, h: 0.11, col: [0, 205, 178], sp: 0.00022, amp: 0.040, ph: 1.5 },
];

// 8 radial bright-spot blobs anchored within bands
const SPOTS = [
  { bi: 0, cx: 0.18, col: [0, 255, 100],  r: 170, fq: 0.00036, ph: 0.0 },
  { bi: 0, cx: 0.52, col: [0, 210, 255],  r: 150, fq: 0.00041, ph: 1.3 },
  { bi: 0, cx: 0.83, col: [120, 0, 255],  r: 140, fq: 0.00028, ph: 2.6 },
  { bi: 1, cx: 0.33, col: [0, 185, 228],  r: 155, fq: 0.00032, ph: 3.8 },
  { bi: 1, cx: 0.72, col: [90, 0, 210],   r: 125, fq: 0.00038, ph: 5.1 },
  { bi: 2, cx: 0.48, col: [160, 0, 255],  r: 120, fq: 0.00044, ph: 0.9 },
  { bi: 3, cx: 0.28, col: [0, 225, 180],  r: 130, fq: 0.00026, ph: 4.1 },
  { bi: 3, cx: 0.74, col: [0, 165, 245],  r: 110, fq: 0.00036, ph: 2.2 },
];
```

**Per frame:**
1. `ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H)` — black background
2. Set `ctx.globalCompositeOperation = 'lighter'`
3. For each band: compute animated center Y = `H * (band.y + band.amp * sin(now * band.sp + band.ph))`, draw a vertical `createLinearGradient` from `yc - ht` to `yc + ht` with bell-curve alpha stops (0 → alpha → alpha×1.7 → alpha → 0) filling the full width
4. For each spot: compute X and Y from parent band's animated Y + own oscillation, draw `createRadialGradient` circle with alpha falloff (0.42 → 0.14 → 0)
5. **Mouse glow:** draw a 230px radial gradient (white-teal, ~13% alpha) centered on cursor position
6. **Click flash:** on click, record position + timestamp; each frame draw an expanding radial gradient ring (radius = age × 310, alpha fades from 0.55 → 0 over 1.4s)
7. Reset `ctx.globalCompositeOperation = 'source-over'`

### Layout

```
position: relative; min-height: 100svh
background: transparent (aurora canvas shows through)
display: flex; flex-direction: column; align-items: center; justify-content: center
padding: 24px 20px

  ├── Wordmark (position: fixed; top: 20px; left: 24px; z-index: 10)
  │     "followgram" — JetBrains Mono 12px, letter-spacing 0.15em,
  │     color: var(--accent-violet) at 85% opacity, lowercase
  │
  └── Content column (max-width: 448px, gap: 26px)
        ├── Hero heading
        ├── Drop zone card
        ├── Error message (conditional)
        ├── Instructions accordion
        └── Privacy note
```

### Hero Heading

```
font-size: clamp(26px, 6vw, 38px)
font-weight: 700
color: #fff
letter-spacing: -0.025em
line-height: 1.15
text-wrap: balance

"Your Instagram network, "
<span color: var(--accent-violet)>"decoded."</span>

Subtext: rgba(255,255,255,0.45), 14px, line-height 1.65
"Upload your official Instagram data export and instantly see who's
not following you back — 100% private, processed entirely in your browser."
```

### Drop Zone Card

```
border: 1.5px dashed rgba(255,255,255,0.14)   [idle]
border: 1.5px dashed var(--accent-violet)      [dragging]
border-radius: 18px
padding: 42px 28px
background: rgba(255,255,255,0.03)             [idle]
background: oklch(68% 0.22 290 / 0.07)        [dragging]
backdrop-filter: blur(12px)
cursor: pointer
transition: border-color 0.2s, background 0.2s

  ├── Icon container (52×52px, border-radius: 14px)
  │     background: oklch(68% 0.22 290 / 0.12)
  │     border: 1px solid oklch(68% 0.22 290 / 0.30)
  │     Upload icon (22px), stroke: var(--accent-violet)
  │     transform: scale(1.08) when dragging
  │
  ├── "Drop your Instagram export here"    [idle]
  │   "Release to analyze"                  [dragging]
  │     font-weight: 600, 15px
  │     color: #fff [idle] / var(--accent-violet) [dragging]
  │
  └── "or click to browse — .zip files only"
        13px, rgba(255,255,255,0.4)
```

### Instructions Accordion

Label: `"HOW TO GET YOUR INSTAGRAM EXPORT"` — 11px, font-weight 600, `rgba(255,255,255,0.25)`, uppercase, letter-spacing 0.1em

4 accordion items, each:
```
border-radius: 10px
border: 1px solid rgba(255,255,255,0.08)
background: rgba(0,0,0,0.45)
backdrop-filter: blur(8px)

Header row (padding: 11px 14px):
  ├── Step number: JetBrains Mono 10px, var(--accent-violet), font-weight 600
  ├── Title: DM Sans 13px, font-weight 500, rgba(255,255,255,0.8)
  └── Chevron SVG (rotates 180° when open, transition: 0.18s)

Expanded body:
  padding: 0 14px 12px 46px
  12px, rgba(255,255,255,0.45), line-height 1.65
```

Steps:
1. **Open Instagram** — Settings & privacy → Your activity → Download your information
2. **Select data to export** — Choose 'Some of your information' → check Followers and following
3. **Request download** — Choose 'Download to device', select JSON format, then tap Request download
4. **Upload here** — Instagram emails a download link (usually minutes). Download the .zip and drop it above.

### Privacy Note
```
"Your data never leaves your device"
display: flex; align-items: center; gap: 7px
font-size: 11px; color: rgba(255,255,255,0.20)
Shield icon (12px SVG, stroke: currentColor)
```

---

## Screen 2 — Loading State

**Component:** inline in `App.tsx` or separate `LoadingScreen.tsx`

```
min-height: 100svh
background: var(--bg-base)
display: flex; flex-direction: column; align-items: center;
justify-content: center; gap: 28px

Pulsing rings (64×64px container):
  3 × <div> position: absolute; inset: 0; border-radius: 50%
      border: 1px solid var(--accent-violet)
      animation: pulse-out 1.8s ease-out [0ms / 180ms / 360ms] infinite

  @keyframes pulse-out {
    0%   { transform: scale(1); opacity: 0.7; }
    100% { transform: scale(2.4); opacity: 0; }
  }

Spinner (32×32px):
  border-radius: 50%
  border: 2px solid transparent
  border-top-color: var(--accent-violet)
  animation: spin 0.8s linear infinite

Text block (text-align: center):
  "Analyzing your network…"  — JetBrains Mono 13px, var(--text-muted), letter-spacing 0.05em
  "Processing follower data in your browser"  — 11px, var(--text-faint), margin-top: 6px
```

---

## Screen 3 — Dashboard

**Component:** `src/components/Dashboard.tsx` (major revision)

### Header (sticky)

```
position: sticky; top: 0; z-index: 20; height: 52px
background: oklch(8% 0.012 265 / 0.9)
backdrop-filter: blur(12px)
border-bottom: 1px solid var(--border)
padding: 0 20px; display: flex; align-items: center; gap: 12px

Left: "followgram" wordmark — JetBrains Mono 12px, var(--accent-violet),
      letter-spacing 0.15em, lowercase

Right: "Analyze another" ghost button
  padding: 6px 12px; border-radius: 8px
  background: var(--bg-raised); border: 1px solid var(--border)
  DM Sans 12px, color: var(--text-muted)
  Upload icon (12px) + label
  hover → color: var(--text-primary); border-color: var(--text-faint)
```

### Stat Cards Row

```
display: flex; gap: 12px; flex-wrap: wrap

4 cards (flex: 1; min-width: 0):
  padding: 16px 18px
  background: var(--bg-raised)
  border: 1px solid var(--border)
  border-radius: 14px

  Label: 11px, font-weight 600, var(--text-faint), uppercase, letter-spacing 0.08em
  Value: JetBrains Mono, clamp(22px, 3vw, 30px), font-weight 700
    • Followers / Following: color var(--text-primary)
    • Mutuals: color var(--accent-violet)
    • Not Following Back: color var(--accent-rose)
  Sub-label: 11px, var(--text-faint), margin-top: 5px

  ⚡ Animate numbers counting up from 0 on mount (800–1000ms, ease-out cubic)
  Use staggered delay: 0ms / 80ms / 160ms / 240ms
```

### Composition + Activity Panel

```
display: grid; grid-template-columns: auto 1fr
background: var(--bg-raised); border: 1px solid var(--border); border-radius: 14px

Left cell (padding: 20px 24px; border-right: 1px solid var(--border)):
  Label: "COMPOSITION" — 11px, font-weight 600, var(--text-faint), uppercase
  NetworkRing component (see below)

Right cell (padding: 20px 24px; overflow: hidden):
  ActivityHeatmap component (see below)
```

#### NetworkRing (SVG donut chart)

Animated SVG donut, 144×144px viewBox. Draws 3 arc segments:

| Segment | Data | Color |
|---------|------|-------|
| Mutuals | `result.mutuals.length` | `var(--accent-violet)` |
| Not Following Back | `result.notFollowingBack.length` | `var(--accent-rose)` |
| Don't Follow Back | `result.notFollowedBack.length` | `var(--accent-amber)` |

- Outer radius R=56, inner radius r=38, center (72, 72)
- Gap between segments: 0.025 radians
- Animate arcs drawing in over 900ms on mount (easeOut cubic)
- Center text: total followers (JetBrains Mono 17px bold) + "followers" label (9.5px)
- Legend below the SVG: colored 8×8px square + label + count (JetBrains Mono 12px)

#### ActivityHeatmap (GitHub-style)

Two rows of monthly cells showing new followers (top, violet) and new following (bottom, amber):

```typescript
// Each cell:
width: 16px; height: 16px; border-radius: 3px
// Followers row: background: oklch(68% 0.22 290 / intensity)
// Following row: background: oklch(75% 0.18 85 / intensity)
// intensity = max(0.07, (newCount / maxCount) * 0.9)
// Hover: outline: 1px solid accent color
// Hover tooltip: "Month: +N followers · +N following"

gap between cells: 3px
Scroll horizontally on overflow
X-axis labels: show month name every 6th cell
```

### User Section

```
background: var(--bg-raised); border: 1px solid var(--border); border-radius: 14px; overflow: hidden

Tab bar (border-bottom: 1px solid var(--border)):
  3 tabs, flex: 1 each, min-width: 100px
  padding: 13px 16px; text-align: center
  Active tab: border-bottom: 2px solid var(--accent-violet); color: var(--text-primary)
  Inactive: border-bottom: 2px solid transparent; color: var(--text-muted)
  Count badge: JetBrains Mono 11px, padding 2px 7px, border-radius 20px
    Active: background oklch(68% 0.22 290 / 0.15), color var(--accent-violet)
    Inactive: background var(--bg-surface), color var(--text-faint)

Tabs (in order):
  1. "Not Following Back" / "Not back" (mobile) — result.notFollowingBack
  2. "Don't Follow Back" / "Pending" (mobile) — result.notFollowedBack
  3. "Mutual Follows" / "Mutuals" (mobile) — result.mutuals

Content area (padding: 16px 18px):
  Description text: 12px, var(--text-muted), margin-bottom: 14px
  UserTable component (see below)
```

#### UserTable (virtualized list)

```
ROW_HEIGHT = 58px; LIST_HEIGHT = 420px

Toolbar:
  Search input (flex: 1; min-width: 160px):
    padding: 7px 10px 7px 30px (left space for search icon)
    background: var(--bg-raised); border: 1px solid var(--border); border-radius: 8px
    DM Sans 12px; color: var(--text-primary)

  Sort buttons (Name | Date):
    padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 500
    Active: background var(--bg-surface), color var(--text-primary)
    Inactive: transparent, color var(--text-muted)
    Arrow icon (9×9px) rotates for asc/desc

Count line: JetBrains Mono 11px, var(--text-faint)

Virtualized list container:
  height: 420px; overflow-y: auto; border: 1px solid var(--border); border-radius: 12px
  Use @tanstack/react-virtual (already installed) for windowing

Each row (height: 58px, position: absolute for virtual):
  <a href="https://instagram.com/{username}" target="_blank">
  padding: 0 14px; display: flex; align-items: center; gap: 12px
  border-bottom: 1px solid var(--border) (last row: none)
  hover: background var(--bg-surface) (transition 0.12s)

  Avatar (34×34px circle):
    background: determined by username.charCodeAt(0) % 6 palette
    border: 1px solid [foreground color at 30% opacity]
    Initial letter: 13px, font-weight 600

  Avatar color palettes (6 options, [text, bg]):
    0: [oklch(68% 0.22 290), oklch(20% 0.08 290)]  violet
    1: [oklch(75% 0.18  85), oklch(20% 0.06  85)]  amber
    2: [oklch(70% 0.16 155), oklch(20% 0.06 155)]  emerald
    3: [oklch(65% 0.20  20), oklch(20% 0.07  20)]  rose
    4: [oklch(72% 0.18 220), oklch(20% 0.06 220)]  blue
    5: [oklch(74% 0.15 125), oklch(20% 0.06 125)]  green

  Username: "@{username}" — flex: 1; 13px; font-weight 500; var(--text-primary); truncate

  Date: formatDate(timestamp * 1000) — JetBrains Mono 11px; var(--text-faint)
    format: "Dec 5, 2023" (month short, day numeric, year numeric)

  External link icon (11px SVG, var(--text-faint), opacity 0.5)

Custom scrollbar:
  ::-webkit-scrollbar { width: 6px }
  ::-webkit-scrollbar-track { background: transparent }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 99px }
```

---

## Interactions & Behavior

### App Flow
```
idle → upload file → 2.4s loading state → dashboard
"Analyze another" button → back to upload
```

### Animations

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Screen transitions | `fade-in` (opacity 0→1, translateY 6px→0) | 350ms | ease |
| Stat card counters | Count from 0 to value, staggered | 800–1000ms | ease-out cubic |
| Network ring arcs | Draw arcs from 0 to full angle | 900ms | ease-out cubic |
| Drop zone icon | scale(1.08) on drag-over | 200ms | ease |
| Loading spinner | rotate 360° | 800ms | linear, infinite |
| Loading pulse rings | scale(1→2.4), opacity(0.7→0) at 0/180/360ms | 1800ms | ease-out, infinite |
| Aurora background | Continuous 60fps canvas animation | ∞ | — |

### Dark Mode

Use existing `ThemeToggle` component — class strategy (`.dark` on `<html>`). The redesign is dark-first; light mode is not part of this handoff.

---

## State Management

No new state required beyond existing `useZipProcessor` hook. Changes:

- `useZipProcessor` return values map directly to `AnalyticsResult` interface
- Dashboard receives `result: AnalyticsResult` and `onReset: () => void`
- Tab state: `useState<'notFollowingBack' | 'notFollowedBack' | 'mutuals'>('notFollowingBack')`
- Search/sort: local `useState` in `UserTable`
- Accordion open step: local `useState<number | null>(null)` in `UploadStep`

---

## Assets

- **No external image assets** — all UI is CSS/SVG
- **Icons used:** Upload, Users, UserPlus, UserCheck, UserMinus, ArrowUp, ArrowDown, ArrowUpDown, ExternalLink, Search, Moon, Sun, Shield (all Lucide — already installed)
- **Fonts:** DM Sans + JetBrains Mono (add Google Fonts import to `index.html`)

---

## Files in This Bundle

| File | Description |
|------|-------------|
| `Followgram Prototype.html` | **Main reference** — open in browser to see the full interactive design |
| `fg-upload.jsx` | Upload screen component (React/Babel reference) |
| `fg-dashboard.jsx` | Dashboard layout component |
| `fg-charts.jsx` | NetworkRing + ActivityHeatmap components |
| `fg-table.jsx` | Virtualized UserTable component |
| `fg-data.js` | Mock data used in the prototype |

> **Note:** The `.jsx` files use Babel standalone and inline styles. When implementing in the real codebase, convert to TypeScript, use Tailwind classes where appropriate, and replace inline style objects with the existing CSS variable system.
