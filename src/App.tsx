import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { useTheme } from "./hooks/useTheme";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  return (
    <AppShell>
      {currentFilePath ? (
        <MarkdownEditor />
      ) : (
        <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
          <p>打开一个 Markdown 文件或文件夹以开始写作</p>
        </div>
      )}
    </AppShell>
  );
}

export default App;
