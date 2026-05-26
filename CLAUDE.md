# IG Connection Analytics - Development Guidelines

## 🎯 Project Overview (WHY & WHAT)

This is a fully client-side analytics dashboard designed to process official Instagram data exports. The primary objective is to allow users to upload their `.zip` export and instantly analyze their network dynamics (e.g., identifying users who don't follow them back, temporal activity) with zero server-side processing, ensuring complete data privacy.

## 🏗️ Architecture & Stack (HOW)

- **Framework:** React 19 (Vite, TypeScript, strict mode).
- **Styling & UI:** Tailwind CSS v4, Shadcn UI (base-nova style, `@base-ui/react`).
- **Data Processing:** 100% in-browser `.zip` extraction (JSZip) and JSON parsing. There is no backend.
- **Virtual Lists:** `@tanstack/react-virtual` for windowed rendering of large user lists.
- **Charts:** Recharts for the cumulative growth area chart.

## 📊 Core Data Contracts

Instagram's export schemas are deeply nested and inconsistent. Claude MUST strictly adhere to these extraction paths:

- **`following.json`:** Root object containing a `relationships_following` array.
  - _Target username path:_ `item.title`
  - _Target timestamp path:_ `item.string_list_data[0].timestamp`
- **`followers_1.json`:** Root is an array of objects.
  - _Target username path:_ `item.string_list_data[0].value`
  - _Target timestamp path:_ `item.string_list_data[0].timestamp`
- Multiple `followers_N.json` files are supported — all are merged and deduplicated.

## 🌗 Dark Mode

Dark mode uses the `.dark` class strategy (not media query). Key details:
- CSS variables for both themes are defined in `src/index.css` under `:root` and `.dark`.
- Tailwind v4 dark variant is registered via `@custom-variant dark (&:where(.dark, .dark *));`.
- `ThemeToggle` component reads `localStorage` and `prefers-color-scheme` on init.
- `index.html` contains an inline `<script>` that applies `.dark` to `<html>` before first paint to prevent flash.

## ⚠️ Known Shadcn / Tailwind v4 Quirks

- **Avoid `<Tabs>` from `@/components/ui/tabs` for layout-critical sections.** The base-nova style `Tabs` component relies on `data-horizontal:flex-col` which maps to a `data-horizontal` boolean attribute that `@base-ui/react` may not set in all environments, causing the tab list to render in a row instead of above the content. Use a custom tab implementation instead (see `Dashboard.tsx`).
- **`shadcn add` uses yarn if `yarn.lock` exists.** Delete `yarn.lock` before running `npx shadcn@latest add ...`, then move generated files from the literal `@/components/ui/` directory to `src/components/ui/`.
- **`tsconfig.app.json`** has `"ignoreDeprecations": "6.0"` to silence the `baseUrl` deprecation warning in TypeScript 6.

## 💻 Development Commands

- `npm run dev` - Start the Vite development server.
- `npm run build` - Build the application for production deployment.
- `npm run lint` - Run ESLint and TypeScript checks.

## 🛑 AI Agent Rules

- **No Backend:** Never suggest or implement backend services, APIs, or external databases. All logic must execute in the browser.
- **Performance:** Array diffing (e.g., `followers` vs `following`) must use `Set` or `Map` for O(n) lookups — these JSON files can be massive for active users. User lists must use `@tanstack/react-virtual` for windowed rendering.
- **Component Usage:** Default to existing Shadcn UI components via Tailwind. See the quirks section above before using `<Tabs>`.
