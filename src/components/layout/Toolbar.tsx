import { useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useTheme } from "../../hooks/useTheme";
import { open as tauriOpen, save as tauriSave } from "@tauri-apps/plugin-dialog";
import { readFile, writeFile } from "../../lib/fs";

export function Toolbar() {
  const { currentFileName, workspacePath, setWorkspace, setCurrentFile, addRecentWorkspace } = useFileStore();
  const { markdownContent, setDirty } = useEditorStore();
  const { toggle } = useTheme();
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
    const basePath = workspacePath || ".";
    const name = `未命名${Date.now()}.md`;
    const fullPath = `${basePath.replace(/\\/g, "/")}/${name}`;
    try {
      await writeFile(fullPath, "");
      setCurrentFile(fullPath, name);
      useEditorStore.getState().setContent("");
    } catch (e) {
      console.error("创建文件失败:", e);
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
      alert(`保存失败: ${e}`);
    }
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="新建" onClick={handleNewFile}>
          +
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="打开文件" onClick={handleOpenFile}>
          O
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="打开文件夹" onClick={handleOpenFolder}>
          F
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="保存" onClick={handleSave}>
          S
        </button>
      </div>
      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath
          ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}`
          : "Markwise"}
        {saveVisible && (
          <span className="ml-2 text-xs text-green-600 dark:text-green-400">已保存 ✓</span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="主题切换" onClick={toggle}>
          T
        </button>
      </div>
    </div>
  );
}
