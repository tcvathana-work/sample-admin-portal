# Fernhill admin

A sample admin portal built on the design system in [docs/DESIGN.md](docs/DESIGN.md): people, teams, an audit log and workspace settings, plus a **Sample UI** section that shows every part of the system working.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

Stack: Vite, React, TypeScript, Tailwind CSS v4 (the token sheet lives in `src/index.css`) and React Router.

There's no backend. `src/data/store.tsx` keeps the state in memory with a short pretend latency and saves it to `localStorage`; **Settings → Reset workspace** brings back the sample data. Any password works on the sign-in screen.

## Layout

- `src/components/ui.tsx` — the core components: buttons, inputs, selects, inline (autosaving) text, chips, avatars, tabs, segmented control, menu, drawer, modal, confirm dialog, empty/error/save states
- `src/components/icons.tsx` — hand-drawn inline SVGs, status marks and team tiles
- `src/components/Shell.tsx` — sidebar, mobile nav drawer, the sheet-on-a-desk layout
- `src/pages/` — Overview, Users (table, user drawer, invite dialog), Teams, Audit log, Settings, Sign in
- `src/pages/sample/` — the Sample UI pages:
  - **Foundations** (`/ui/foundations`): palette, semantic colours, type scale, radius, shadows, highlighter marks, icons
  - **Components** (`/ui/components`): buttons, badges, chips, avatars, tabs, segmented control, menus, banner, errors, save state, drawer, modal, confirm dialog, empty and loading states
  - **Forms** (`/ui/forms`): a full form with an explicit save, validation and an unsaved-changes guard; quick add with `@name` / date / `!priority` shorthand; fields that edit in place
  - **Board** (`/ui/board`): columns with drag and drop and a "Move to" menu for touch screens
  - **Timeline** (`/ui/timeline`): zoom levels, shaded weekends, a today line, late items ringed in red, sticky labels, print layout
