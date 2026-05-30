import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";
import { readFile, writeFile, fileExists } from "../../lib/fs";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";

export function WelcomePage() {
  const { recentWorkspaces, setWorkspace, setCurrentFile, addRecentWorkspace } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);
  const defaultWorkspace = useSettingsStore((s) => s.defaultWorkspace);

  const handleOpenFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      setWorkspace(selected);
      addRecentWorkspace(selected);
    }
  };

  const handleOpenFile = async () => {
    const selected = await tauriOpen({
      multiple: false,
      title: "打开 Markdown 文件",
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
    });
    if (selected && typeof selected === "string") {
      const content = await readFile(selected);
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setCurrentFile(selected, name);
      setContent(content);
    }
  };

  const handleNewFile = async () => {
    const name = `未命名${Date.now()}.md`;
    if (defaultWorkspace) {
      const path = `${defaultWorkspace.replace(/\\/g, "/")}/${name}`;
      await writeFile(path, "");
      setCurrentFile(path, name);
      setContent("");
      setWorkspace(defaultWorkspace);
      return;
    }
    setCurrentFile("", name);
    setContent("");
  };

  const handleOpenWorkspace = async (path: string) => {
    const exists = await fileExists(path);
    if (exists) {
      setWorkspace(path);
      addRecentWorkspace(path);
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold text-[var(--color-text-heading)] mb-2">Markwise</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">
          AI-first Markdown 编辑器
        </p>

        <div className="flex gap-3 justify-center mb-8">
          <button
            className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-md hover:opacity-90 text-sm"
            onClick={handleNewFile}
          >
            新建文件
          </button>
          <button
            className="px-4 py-2 border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-sm"
            onClick={handleOpenFile}
          >
            打开文件
          </button>
          <button
            className="px-4 py-2 border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-sm"
            onClick={handleOpenFolder}
          >
            打开文件夹
          </button>
        </div>

        {recentWorkspaces.length > 0 && (
          <div className="text-left">
            <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2 uppercase tracking-wide">
              最近工作区
            </h2>
            <div className="space-y-1">
              {recentWorkspaces.map((p) => (
                <button
                  key={p}
                  className="w-full text-left px-3 py-1.5 text-sm text-[var(--color-text-primary)] rounded hover:bg-black/5 dark:hover:bg-white/5 truncate block"
                  onClick={() => handleOpenWorkspace(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
