import { useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useTheme } from "../../hooks/useTheme";
import { open as tauriOpen, save as tauriSave } from "@tauri-apps/plugin-dialog";
import { readFile, writeFile } from "../../lib/fs";

function Icon({ d, size = 15 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Toolbar() {
  const { currentFileName, workspacePath, setWorkspace, setCurrentFile, addRecent } = useFileStore();
  const { markdownContent, setDirty } = useEditorStore();
  const { theme, toggle } = useTheme();
  const [saveVisible, setSaveVisible] = useState(false);

  const showSaveIndicator = () => {
    setSaveVisible(true);
    setTimeout(() => setSaveVisible(false), 1800);
  };

  const handleOpenFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setWorkspace(selected);
      addRecent(selected, name, true);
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
      useEditorStore.getState().setContent(content);
      addRecent(selected, name, false);
    }
  };

  const handleNewFile = async () => {
    if (workspacePath) {
      const name = `未命名${Date.now()}.md`;
      const fullPath = `${workspacePath.replace(/\\/g, "/")}/${name}`;
      try {
        await writeFile(fullPath, "");
        setCurrentFile(fullPath, name);
        useEditorStore.getState().setContent("");
      } catch (e) { console.error("创建文件失败:", e); }
    } else {
      const name = `未命名${Date.now()}.md`;
      setCurrentFile("", name);
      useEditorStore.getState().setContent("");
    }
  };

  const handleSave = async () => {
    const path = useFileStore.getState().currentFilePath;
    const content = useEditorStore.getState().markdownContent;
    if (!path) {
      try {
        const selected = await tauriSave({ title: "保存文件", filters: [{ name: "Markdown", extensions: ["md"] }] });
        if (selected) {
          await writeFile(selected, content);
          const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
          setCurrentFile(selected, name);
          setDirty(false);
          showSaveIndicator();
        }
      } catch (e) { console.error("保存失败:", e); }
      return;
    }
    try {
      await writeFile(path, content);
      setDirty(false);
      showSaveIndicator();
    } catch (e) { console.error("保存失败:", e); }
  };

  return (
    <div className="glass border-b border-[var(--color-border)] select-none" style={{ boxShadow: "var(--shadow-sm)" }}>
      <div className="flex items-center gap-0.5 px-3 py-1.5">
        <button className="btn-ghost" title="新建" onClick={handleNewFile}>
          <Icon d="M12 5v14M5 12h14" size={16} />
        </button>
        <button className="btn-ghost" title="打开文件" onClick={handleOpenFile}>
          <Icon d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-2l-2-3H9L7 5H5a2 2 0 00-2 2z" size={16} />
        </button>
        <button className="btn-ghost" title="打开文件夹" onClick={handleOpenFolder}>
          <Icon d="M2 6a2 2 0 012-2h5l2 2h9a2 2 0 012 2v6" size={16} />
        </button>
        <button className="btn-ghost" title="保存" onClick={handleSave}>
          <Icon d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8" size={16} />
        </button>

        <div className="flex-1 text-[13px] text-[var(--color-text-secondary)] truncate px-3">
          {workspacePath
            ? `${currentFileName || workspacePath}`
            : "Markwise"}
          {saveVisible && (
            <span className="ml-2 text-[11px] text-[var(--color-accent)] animate-in fade-in duration-200">已保存</span>
          )}
        </div>

        <button className="btn-ghost" title={theme === "light" ? "暗色模式" : "亮色模式"} onClick={toggle}>
          {theme === "light"
            ? <Icon d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" size={15} />
            : <Icon d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" size={15} />
          }
        </button>
      </div>
    </div>
  );
}
