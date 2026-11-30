import { useEffect, useId, useState, type ComponentType } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router";
import { useNeedsYou, useStore } from "../data/store";
import { ROLE_LABEL } from "../data/types";
import { IconAudit, IconBoard, IconComponents, IconForm, IconMenu, IconOverview, IconSearch, IconSettings, IconSwatch, IconTeams, IconTimeline, IconUsers, Logo, TeamTile } from "./icons";
import { Avatar, Drawer, Menu, cx } from "./ui";

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  count?: number;
}

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-md px-1 py-0.5">
      <Logo />
      <span className="text-[15px] font-extrabold tracking-tight font-stretch-expanded">Fernhill</span>
      <span className="rounded-sm border border-rule px-1 text-badge font-semibold text-pencil">Admin</span>
    </Link>
  );
}

function NavList({ items }: { items: NavItem[] }) {
  return (
    <ul className="space-y-0.5">
      {items.map(({ to, label, icon: Icon, count }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cx("tap flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors", isActive ? "font-semibold text-ink" : "text-ink-soft hover:bg-paper-deep hover:text-ink")
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={isActive ? "text-ink" : "text-pencil"} />
                <span className={cx("-mx-1 px-1", isActive && "mark")}>{label}</span>
                {count !== undefined && (
                  <span className="mark num ml-auto px-1.5 text-badge font-semibold text-ink" aria-label={`${count} need you`}>
                    {count}
                  </span>
                )}
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function Sidebar() {
  const { state, me, actions } = useStore();
  const needs = useNeedsYou();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const searchId = useId();
  const sampleId = useId();

  const nav: NavItem[] = [
    { to: "/", label: "Overview", icon: IconOverview, count: needs.count || undefined },
    { to: "/users", label: "Users", icon: IconUsers },
    { to: "/teams", label: "Teams", icon: IconTeams },
    { to: "/audit", label: "Audit log", icon: IconAudit },
    { to: "/settings", label: "Settings", icon: IconSettings },
  ];

  const sampleNav: NavItem[] = [
    { to: "/ui/foundations", label: "Foundations", icon: IconSwatch },
    { to: "/ui/components", label: "Components", icon: IconComponents },
    { to: "/ui/forms", label: "Forms", icon: IconForm },
    { to: "/ui/board", label: "Board", icon: IconBoard },
    { to: "/ui/timeline", label: "Timeline", icon: IconTimeline },
  ];

  const teamCounts = new Map<string, number>();
  for (const u of state.users) if (u.teamId) teamCounts.set(u.teamId, (teamCounts.get(u.teamId) ?? 0) + 1);
  const activeTeam = location.pathname === "/users" ? params.get("team") : null;

  return (
    <div className="flex h-full flex-col gap-5 px-3 py-4">
      <div className="px-1">
        <Wordmark />
      </div>

      <Link to="/settings" className="-mt-1 flex items-center justify-between rounded-md px-2.5 py-1.5 transition-colors hover:bg-paper-deep">
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{state.settings.workspaceName}</span>
          <span className="block truncate text-badge text-pencil font-stretch-semi-condensed">
            {state.settings.workspaceSlug}.fernhill.app
          </span>
        </span>
      </Link>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(query.trim() ? `/users?q=${encodeURIComponent(query.trim())}` : "/users");
        }}
        className="relative"
      >
        <label htmlFor={searchId} className="sr-only">
          Search users
        </label>
        <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-pencil" />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users"
          className="w-full rounded-md border border-rule bg-sheet py-1.5 pr-3 pl-8 text-sm placeholder:text-faint focus:border-ink focus:outline-none focus-visible:outline-none"
        />
      </form>

      <nav aria-label="Main">
        <NavList items={nav} />
      </nav>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto">
        <nav aria-labelledby={sampleId}>
          <p id={sampleId} className="px-2.5 pb-1.5 text-xs text-pencil">
            Sample UI
          </p>
          <NavList items={sampleNav} />
        </nav>
        <div>
          <p className="px-2.5 pb-1.5 text-xs text-pencil">Teams</p>
          <ul className="space-y-0.5">
            {state.teams.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/users?team=${t.id}`}
                  aria-current={activeTeam === t.id ? "page" : undefined}
                  className={cx(
                    "tap flex items-center gap-2.5 rounded-md px-2.5 py-1 text-sm transition-colors hover:bg-paper-deep hover:text-ink",
                    activeTeam === t.id ? "font-semibold text-ink" : "text-ink-soft",
                  )}
                >
                  <TeamTile color={t.color} />
                  <span className="truncate">{t.name}</span>
                  <span className="num ml-auto text-xs text-pencil">{teamCounts.get(t.id) ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {me && (
        <div className="flex items-center gap-2.5 border-t border-rule px-1 pt-3">
          <Avatar name={me.name} size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{me.name}</p>
            <p className="truncate text-xs text-pencil">{ROLE_LABEL[me.role]}</p>
          </div>
          <Menu
            label="Account"
            placement="top"
            items={[
              { label: "Your profile", onSelect: () => navigate(`/users?item=${me.id}`) },
              { label: "Workspace settings", onSelect: () => navigate("/settings") },
              {
                label: "Sign out",
                onSelect: () => {
                  actions.signOut();
                  navigate("/sign-in");
                },
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export function Shell() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const { state } = useStore();
  const navTitle = useId();

  useEffect(() => setNavOpen(false), [location.pathname, location.search]);

  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 md:block print:hidden">
        <Sidebar />
      </aside>

      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-rule bg-paper px-2 py-2 md:hidden print:hidden">
        <button type="button" aria-label="Open navigation" onClick={() => setNavOpen(true)} className="tap rounded-md p-1.5 text-ink-soft hover:bg-paper-deep">
          <IconMenu />
        </button>
        <Logo />
        <span className="truncate text-sm font-semibold">{state.settings.workspaceName}</span>
      </div>

      {navOpen && (
        <Drawer side="left" onClose={() => setNavOpen(false)} labelledBy={navTitle} className="w-64 max-w-[85vw] bg-paper">
          <h2 id={navTitle} className="sr-only">
            Navigation
          </h2>
          <Sidebar />
        </Drawer>
      )}

      <main className="min-w-0 flex-1 bg-sheet md:my-2 md:mr-2 md:min-h-[calc(100dvh-1rem)] md:rounded-xl md:border md:border-rule print:m-0 print:border-0">
        <Outlet />
      </main>
    </div>
  );
}

export { Wordmark };
