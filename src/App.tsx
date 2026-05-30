import { AppShell } from "./components/layout/AppShell";
import { useTheme } from "./hooks/useTheme";

function App() {
  useTheme();

  return (
    <AppShell>
      <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
        <p>打开一个 Markdown 文件或文件夹以开始写作</p>
      </div>
    </AppShell>
  );
}

export default App;
