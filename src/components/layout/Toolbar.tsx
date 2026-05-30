import { useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useTheme } from "../../hooks/useTheme";
import { open as tauriOpen, save as tauriSave } from "@tauri-apps/plugin-dialog";
import { readFile, writeFile, createDir, fileExists } from "../../lib/fs";
import { homeDir, join } from "@tauri-apps/api/path";

// SVG icons (Lucide-style, 24x24 viewBox, 1.8px stroke)
const ICONS = {
  plus: "M12 5v14M5 12h14",
  file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6",
  folder: "M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z",
  save: "M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8",
  sun: "M12 3v1m0 16v1m8.66-13.66l-.71.71M4.05 19.95l-.71.71M21 12h-1M4 12H3m16.66 7.95l-.71-.71M4.05 4.05l-.71-.71M16 12a4 4 0 11-8 0 4 4 0 018 0z",
  moon: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
} as const;

function Svg({ d, size = 15 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

async function ensureDefaultWorkspace(): Promise<string> {
  const home = await homeDir();
  const defaultPath = await join(home, ".markwise");
  if (!(await fileExists(defaultPath))) {
    await createDir(defaultPath);
  }
  return defaultPath;
}

export function Toolbar() {
  const { currentFileName, workspacePath, setWorkspace, setCurrentFile, addRecent, refresh } = useFileStore();
  const { markdownContent, setDirty } = useEditorStore();
  const { theme, toggle } = useTheme();
  const [saveVisible, setSaveVisible] = useState(false);

  const showSaved = () => { setSaveVisible(true); setTimeout(() => setSaveVisible(false), 1800); };

  const openFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setWorkspace(selected);
      addRecent(selected, name, true);
    }
  };

  const openFile = async () => {
    const selected = await tauriOpen({ multiple: false, title: "打开 Markdown 文件", filters: [{ name: "Markdown", extensions: ["md", "markdown"] }] });
    if (selected && typeof selected === "string") {
      const content = await readFile(selected);
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setCurrentFile(selected, name);
      useEditorStore.getState().setContent(content);
      addRecent(selected, name, false);
    }
  };

  const newFile = async () => {
    const basePath = workspacePath || await ensureDefaultWorkspace();
    if (!workspacePath) { setWorkspace(basePath); addRecent(basePath, ".markwise", true); }
    const name = `未命名${Date.now()}.md`;
    const fullPath = await join(basePath, name);
    try {
      await writeFile(fullPath, "");
      setCurrentFile(fullPath, name);
      useEditorStore.getState().setContent("");
      refresh();
    } catch (e) { console.error("创建文件失败:", e); }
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
          showSaved();
        }
      } catch (e) { console.error("保存失败:", e); }
      return;
    }
    try { await writeFile(path, content); setDirty(false); showSaved(); }
    catch (e) { console.error("保存失败:", e); }
  };

  return (
    <div className="glass border-b border-[var(--color-border)] select-none" style={{ boxShadow: "var(--shadow-sm)" }}>
      <div className="flex items-center gap-0.5 px-3 py-1.5">
        <button className="btn-ghost" title="新建文件" onClick={newFile}>
          <Svg d={ICONS.plus} size={15} />
        </button>
        <button className="btn-ghost" title="打开文件" onClick={openFile}>
          <Svg d={ICONS.file} size={14} />
        </button>
        <button className="btn-ghost" title="打开文件夹" onClick={openFolder}>
          <Svg d={ICONS.folder} size={15} />
        </button>
        <button className="btn-ghost" title="保存" onClick={handleSave}>
          <Svg d={ICONS.save} size={15} />
        </button>

        <div className="flex-1 text-[12px] text-[var(--color-text-secondary)] truncate px-3">
          {currentFileName || "Markwise"}
          {saveVisible && <span className="ml-2 text-[11px] text-[var(--color-accent)]">已保存</span>}
        </div>

        <button className="btn-ghost" title={theme === "light" ? "暗色模式" : "亮色模式"} onClick={toggle}>
          <Svg d={theme === "light" ? ICONS.moon : ICONS.sun} size={15} />
        </button>
      </div>
    </div>
  );
}
