import { useState, useEffect } from "react";
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { WelcomePage } from "./components/welcome/WelcomePage";
import { SettingsDialog } from "./components/settings/SettingsDialog";
import { ToastContainer } from "./components/shared/Toast";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  useAutoSave();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <AppShell>
        {currentFilePath ? <MarkdownEditor /> : <WelcomePage />}
      </AppShell>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <ToastContainer />
    </>
  );
}

export default App;
