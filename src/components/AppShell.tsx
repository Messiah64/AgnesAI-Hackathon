import { BookOpen, Library, Plus } from "lucide-react";

type AppShellProps = {
  route: string;
  onNavigate: (path: string) => void;
  progressLabel?: string;
  children: React.ReactNode;
};

export function AppShell({ route, onNavigate, progressLabel, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="top-nav">
        <button className="brand-mark" type="button" onClick={() => onNavigate("/library")}>
          <span className="brand-icon">
            <BookOpen size={18} strokeWidth={2.4} />
          </span>
          <span>Coursify</span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          <button
            className={route.startsWith("/library") || route === "/" ? "nav-link active" : "nav-link"}
            type="button"
            onClick={() => onNavigate("/library")}
          >
            <Library size={16} />
            Library
          </button>
          <button
            className={route.startsWith("/create") ? "nav-link active" : "nav-link"}
            type="button"
            onClick={() => onNavigate("/create")}
          >
            <Plus size={16} />
            Create Course
          </button>
        </nav>

        {progressLabel ? <div className="nav-status tabular">{progressLabel}</div> : null}
      </header>
      <main>{children}</main>
    </div>
  );
}
