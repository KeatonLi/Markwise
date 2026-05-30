import { useState } from "react";
import { FileTree } from "../files/FileTree";
import { useFileStore } from "../../stores/fileStore";
import { readFile } from "../../lib/fs";
import { useEditorStore } from "../../stores/editorStore";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { setCurrentFile, workspacePath, addRecent } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);

  const handleFileClick = async (path: string, name: string) => {
    try {
      const content = await readFile(path);
      setCurrentFile(path, name);
      setContent(content);
      addRecent(path, name, false);
    } catch (e) { console.error("打开文件失败:", e); }
  };

  // Collapsed: thin strip, barely visible
  if (collapsed) {
    return (
      <div className="flex flex-col items-center w-9 glass border-r border-[var(--color-border)]">
        <button className="btn-ghost mt-2" title="展开侧边栏" onClick={() => setCollapsed(false)}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-52 glass border-r border-[var(--color-border)]">
      {/* Header: compact, subtle */}
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-[10px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest">文件</span>
        <div className="flex items-center gap-0.5">
          <button className="btn-ghost p-1" title="折叠" onClick={() => setCollapsed(true)}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
        </div>
      </div>
      {/* File list: embedded feel, minimal */}
      <div className="flex-1 overflow-y-auto px-1.5 pb-2">
        {workspacePath ? (
          <FileTree onFileClick={handleFileClick} />
        ) : (
          <div className="px-2 py-6 text-center">
            <p className="text-[11px] text-[var(--color-text-secondary)]">打开文件夹</p>
          </div>
        )}
      </div>
    </div>
  );
}
