import { Toolbar } from "./Toolbar";
import { StatusBar } from "./StatusBar";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
  onOpenSettings: () => void;
}

export function AppShell({ children, onOpenSettings }: AppShellProps) {
  return (
    <div className="flex flex-col h-screen w-screen bg-[var(--color-bg-base)]">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-[var(--color-bg-primary)]">
          {children}
        </main>
      </div>
      <StatusBar onOpenSettings={onOpenSettings} />
    </div>
  );
}
