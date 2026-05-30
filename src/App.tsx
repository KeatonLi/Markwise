import { useState, useEffect } from "react";
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { WelcomePage } from "./components/welcome/WelcomePage";
import { AISettingsPanel } from "./components/settings/AISettingsPanel";
import { ToastContainer } from "./components/shared/Toast";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  useAutoSave();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const currentFilePath = useFileStore((s) => s.currentFilePath);
  const loadRecent = useFileStore((s) => s.loadRecent);

  useEffect(() => { loadRecent(); }, []);

  return (
    <>
      <AppShell onOpenSettings={() => setSettingsOpen(true)}>
        {currentFilePath ? (
          <MarkdownEditor key={currentFilePath} />
        ) : (
          <WelcomePage />
        )}
      </AppShell>
      <AISettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ToastContainer />
    </>
  );
}

export default App;
