import { useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useTheme } from "../../hooks/useTheme";
import { open as tauriOpen, save as tauriSave } from "@tauri-apps/plugin-dialog";
import { readFile, writeFile } from "../../lib/fs";

function IconNew() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 2v12M2 8h12"/>
    </svg>
  );
}

function IconOpen() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 4.5V13h12V5.5H6.5L5 2.5H2v2z"/>
    </svg>
  );
}

function IconFolder() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 4v9h12V5H7L5.5 3H3.5L2 4z"/>
    </svg>
  );
}

function IconSave() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 2v12h10V4.5L10.5 2H3zm7 0v4H5V2h5z"/>
    </svg>
  );
}

function IconSun() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="3"/>
      <path d="M8 1.5v1M8 13.5v1M3.4 3.4l.7.7M11.9 11.9l.7.7M1.5 8h1M13.5 8h1M3.4 12.6l.7-.7M11.9 4.1l.7-.7"/>
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M13.5 10.5A6 6 0 0 1 5.5 2.5 6 6 0 1 0 13.5 10.5z"/>
    </svg>
  );
}

export function Toolbar() {
  const { currentFileName, workspacePath, setWorkspace, setCurrentFile, addRecentWorkspace } = useFileStore();
  const { markdownContent, setDirty } = useEditorStore();
  const { theme, toggle } = useTheme();
  const [saveVisible, setSaveVisible] = useState(false);

  const showSaveIndicator = () => {
    setSaveVisible(true);
    setTimeout(() => setSaveVisible(false), 2000);
  };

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
      useEditorStore.getState().setContent(content);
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
      } catch (e) {
        console.error("创建文件失败:", e);
      }
    } else {
      // 无工作区时创建无路径缓冲区，不写磁盘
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
        const selected = await tauriSave({
          title: "保存文件",
          filters: [{ name: "Markdown", extensions: ["md"] }],
        });
        if (selected) {
          await writeFile(selected, content);
          const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
          setCurrentFile(selected, name);
          setDirty(false);
          showSaveIndicator();
        }
      } catch (e) {
        console.error("保存失败:", e);
      }
      return;
    }

    try {
      await writeFile(path, content);
      setDirty(false);
      showSaveIndicator();
    } catch (e) {
      console.error("保存失败:", e);
    }
  };

  return (
    <div className="flex items-center gap-1 px-3 py-1 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <button
        className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        title="新建"
        onClick={handleNewFile}
      >
        <IconNew />
      </button>
      <button
        className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        title="打开文件"
        onClick={handleOpenFile}
      >
        <IconOpen />
      </button>
      <button
        className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        title="打开文件夹"
        onClick={handleOpenFolder}
      >
        <IconFolder />
      </button>
      <button
        className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        title="保存"
        onClick={handleSave}
      >
        <IconSave />
      </button>

      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath
          ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}`
          : "Markwise"}
        {saveVisible && (
          <span className="ml-2 text-xs text-green-600 dark:text-green-400 animate-pulse">已保存</span>
        )}
      </div>

      <button
        className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        title="切换主题"
        onClick={toggle}
      >
        {theme === "light" ? <IconMoon /> : <IconSun />}
      </button>
    </div>
  );
}
