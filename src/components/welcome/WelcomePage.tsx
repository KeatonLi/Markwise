import { useEffect } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { readFile, writeFile, fileExists } from "../../lib/fs";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";

export function WelcomePage() {
  const { recentEntries, setWorkspace, setCurrentFile, addRecent, loadRecent } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);

  useEffect(() => { loadRecent(); }, []);

  const handleOpenFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setWorkspace(selected);
      addRecent(selected, name, true);
    }
  };

  const handleOpenFile = async () => {
    const selected = await tauriOpen({ multiple: false, title: "打开 Markdown 文件", filters: [{ name: "Markdown", extensions: ["md", "markdown"] }] });
    if (selected && typeof selected === "string") {
      const content = await readFile(selected);
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setCurrentFile(selected, name);
      setContent(content);
      addRecent(selected, name, false);
    }
  };

  const handleNewFile = async () => {
    const name = `未命名${Date.now()}.md`;
    setCurrentFile("", name);
    setContent("");
  };

  const handleOpenRecent = async (entry: { path: string; name: string; isFolder: boolean }) => {
    if (entry.isFolder) {
      const exists = await fileExists(entry.path);
      if (exists) { setWorkspace(entry.path); addRecent(entry.path, entry.name, true); }
      return;
    }
    const exists = await fileExists(entry.path);
    if (exists) {
      const content = await readFile(entry.path);
      setCurrentFile(entry.path, entry.name);
      setContent(content);
      addRecent(entry.path, entry.name, false);
    }
  };

  return (
    <div className="flex items-center justify-center h-full bg-[var(--color-bg-base)]">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-bold text-[var(--color-text-heading)] mb-1 tracking-tight">Markwise</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">AI-first Markdown 编辑器</p>

        <div className="flex gap-2.5 justify-center mb-10">
          <button className="btn-primary" onClick={handleNewFile}>新建文件</button>
          <button
            className="px-4 py-2 rounded-[10px] border border-[var(--color-border)] text-[var(--color-text-primary)] text-sm font-medium bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] transition-colors"
            onClick={handleOpenFile}
          >打开文件</button>
          <button
            className="px-4 py-2 rounded-[10px] border border-[var(--color-border)] text-[var(--color-text-primary)] text-sm font-medium bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] transition-colors"
            onClick={handleOpenFolder}
          >打开文件夹</button>
        </div>

        {recentEntries.length > 0 && (
          <div className="text-left">
            <h2 className="text-[11px] font-semibold text-[var(--color-text-secondary)] mb-2 uppercase tracking-wider">最近</h2>
            <div className="space-y-0.5">
              {recentEntries.slice(0, 12).map((e) => (
                <button
                  key={`${e.path}-${e.timestamp}`}
                  className="w-full text-left px-3 py-1.5 text-[13px] text-[var(--color-text-primary)] rounded-lg hover:bg-[var(--color-bg-secondary)] truncate flex items-center gap-2 transition-colors"
                  onClick={() => handleOpenRecent(e)}
                >
                  <span className="text-xs shrink-0">{e.isFolder ? "📁" : "📄"}</span>
                  <span className="truncate">{e.name}</span>
                  <span className="text-[10px] text-[var(--color-text-secondary)] truncate ml-auto">{e.path}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
