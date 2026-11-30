import type { ReactNode } from "react";
import { Link, Navigate, RouterProvider, createBrowserRouter, useLocation } from "react-router";
import { StoreProvider, useStore } from "./data/store";
import { Shell } from "./components/Shell";
import { EmptyState, Page, linkClass } from "./components/ui";
import AuditLog from "./pages/AuditLog";
import Overview from "./pages/Overview";
import Settings from "./pages/Settings";
import SignIn from "./pages/SignIn";
import Teams from "./pages/Teams";
import Users from "./pages/Users";
import Board from "./pages/sample/Board";
import Components from "./pages/sample/Components";
import Forms from "./pages/sample/Forms";
import Foundations from "./pages/sample/Foundations";
import Timeline from "./pages/sample/Timeline";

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
          <Link to="/" className={`text-sm ${linkClass}`}>
            Go to the overview
          </Link>
        }
      >
        The link may be old, or the page may have moved.
      </EmptyState>
    </Page>
  );
}

// A data router, so pages can use useBlocker to guard unsaved changes.
const router = createBrowserRouter([
  { path: "/sign-in", element: <SignIn /> },
  {
    element: (
      <RequireAuth>
        <Shell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Overview /> },
      { path: "users", element: <Users /> },
      { path: "teams", element: <Teams /> },
      { path: "audit", element: <AuditLog /> },
      { path: "settings", element: <Settings /> },
      { path: "ui", element: <Navigate to="/ui/foundations" replace /> },
      { path: "ui/foundations", element: <Foundations /> },
      { path: "ui/components", element: <Components /> },
      { path: "ui/forms", element: <Forms /> },
      { path: "ui/board", element: <Board /> },
      { path: "ui/timeline", element: <Timeline /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
