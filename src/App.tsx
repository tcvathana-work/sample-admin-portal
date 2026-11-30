import type { ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router";
import { StoreProvider, useStore } from "./data/store";
import { Shell } from "./components/Shell";
import { EmptyState, Page } from "./components/ui";
import AuditLog from "./pages/AuditLog";
import Overview from "./pages/Overview";
import Settings from "./pages/Settings";
import SignIn from "./pages/SignIn";
import Teams from "./pages/Teams";
import Users from "./pages/Users";

function RequireAuth({ children }: { children: ReactNode }) {
  const { state } = useStore();
  const location = useLocation();
  if (!state.signedIn) return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

function NotFound() {
  return (
    <Page>
      <EmptyState
        title="There’s no page here"
        action={
          <Link to="/" className="text-sm font-medium underline decoration-rule underline-offset-2 hover:decoration-ink">
            Go to the overview
          </Link>
        }
      >
        The link may be old, or the page may have moved.
      </EmptyState>
    </Page>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/sign-in" element={<SignIn />} />
          <Route
            element={
              <RequireAuth>
                <Shell />
              </RequireAuth>
            }
          >
            <Route index element={<Overview />} />
            <Route path="users" element={<Users />} />
            <Route path="teams" element={<Teams />} />
            <Route path="audit" element={<AuditLog />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
