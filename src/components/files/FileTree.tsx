import { useEffect, useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import type { FileNode } from "../../stores/fileStore";
import { listDir } from "../../lib/fs";

interface FileTreeProps {
  onFileClick: (path: string, name: string) => void;
}

export function FileTree({ onFileClick }: FileTreeProps) {
  const { workspacePath, fileTree, currentFilePath, setFileTree } = useFileStore();
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!workspacePath) return;
    loadDir(workspacePath);
  }, [workspacePath]);

  const loadDir = async (dirPath: string) => {
    try {
      const entries = await listDir(dirPath);
      setFileTree(entries.map((e) => ({ name: e.name, path: e.path, isDirectory: e.is_directory })));
    } catch { /* ignore */ }
  };

  const toggleExpand = async (dirPath: string) => {
    const next = new Set(expandedDirs);
    if (next.has(dirPath)) { next.delete(dirPath); }
    else {
      next.add(dirPath);
      try {
        const entries = await listDir(dirPath);
        const children: FileNode[] = entries.map((e) => ({ name: e.name, path: e.path, isDirectory: e.is_directory }));
        const update = (nodes: FileNode[]): FileNode[] =>
          nodes.map((n) => n.path === dirPath ? { ...n, children } : n.children ? { ...n, children: update(n.children) } : n);
        setFileTree(update(fileTree));
      } catch { /* ignore */ }
    }
    setExpandedDirs(next);
  };

  const renderNodes = (nodes: FileNode[], depth = 0) =>
    nodes.map((node) => (
      <div key={node.path}>
        <div
          className={`flex items-center gap-1.5 px-2 py-0.5 cursor-pointer rounded-md text-[13px] transition-colors ${
            currentFilePath === node.path
              ? "bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
              : "text-[var(--color-text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
          style={{ paddingLeft: `${8 + depth * 14}px` }}
          onClick={() => node.isDirectory ? toggleExpand(node.path) : onFileClick(node.path, node.name)}
        >
          <span className="text-[10px] w-3.5 text-center shrink-0 text-[var(--color-text-secondary)]">
            {node.isDirectory ? (expandedDirs.has(node.path) ? "▾" : "▸") : ""}
          </span>
          <span className="truncate">{node.name}</span>
        </div>
        {node.isDirectory && expandedDirs.has(node.path) && node.children && renderNodes(node.children, depth + 1)}
      </div>
    ));

  if (fileTree.length === 0) {
    return <p className="text-xs text-[var(--color-text-secondary)] px-2 py-4 text-center">空文件夹</p>;
  }

  return <div>{renderNodes(fileTree)}</div>;
}
