# IG Connection Analytics - Development Guidelines

## 🎯 Project Overview (WHY & WHAT)

This is a fully client-side analytics dashboard designed to process official Instagram data exports. The primary objective is to allow users to upload their `.zip` export and instantly analyze their network dynamics (e.g., identifying users who don't follow them back, temporal activity) with zero server-side processing, ensuring complete data privacy.

## 🏗️ Architecture & Stack (HOW)

- **Framework:** React (Vite, TypeScript).
- **Styling & UI:** TailwindCSS, Shadcn UI.
- **Data Processing:** 100% in-browser `.zip` extraction and JSON parsing. There is no backend.

## 📊 Core Data Contracts

Instagram's export schemas are deeply nested and inconsistent. Claude MUST strictly adhere to these extraction paths:

- **`following.json`:** Root object containing a `relationships_following` array.
  - _Target username path:_ `item.title`
  - _Target timestamp path:_ `item.string_list_data[0].timestamp`
- **`followers_1.json`:** Root is an array of objects.
  - _Target username path:_ `item.string_list_data[0].value`
  - _Target timestamp path:_ `item.string_list_data[0].timestamp`

## 💻 Development Commands

- `npm run dev` - Start the Vite development server.
- `npm run build` - Build the application for production deployment.
- `npm run lint` - Run ESLint and TypeScript checks.

## 🛑 AI Agent Rules

- **No Backend:** Never suggest or implement backend services, APIs, or external databases. All logic must execute in the browser.
- **Performance:** Array diffing (e.g., `followers` vs `following`) must be optimized (e.g., using `Set` or `Map` data structures) as these JSON files can be massive for active users.
- **Component Usage:** Always default to using or extending existing Shadcn UI components via Tailwind before suggesting custom CSS or third-party UI libraries.
