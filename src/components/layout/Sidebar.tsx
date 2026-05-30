import { useState } from "react";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="flex flex-col items-center w-10 border-r border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
        <button
          className="mt-2 p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm"
          onClick={() => setCollapsed(false)}
          title="展开侧边栏"
        >
          &gt;
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-60 border-r border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-border)]">
        <span className="text-xs font-semibold text-[var(--color-text-secondary)]">文件</span>
        <button
          className="text-xs px-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
          onClick={() => setCollapsed(true)}
          title="折叠侧边栏"
        >
          &lt;
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        <p className="text-xs text-[var(--color-text-secondary)] p-2">请打开一个文件夹</p>
      </div>
    </div>
  );
}
