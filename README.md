# Fernhill admin

A sample admin portal built on the design system in [docs/DESIGN.md](docs/DESIGN.md): people, teams, an audit log and workspace settings.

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
