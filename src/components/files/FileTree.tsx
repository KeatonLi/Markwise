import { useEffect, useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import type { FileNode } from "../../stores/fileStore";
import { listDir } from "../../lib/fs";

interface FileTreeProps {
  onFileClick: (path: string, name: string) => void;
}

export function FileTree({ onFileClick }: FileTreeProps) {
  const { workspacePath, fileTree, currentFilePath, setFileTree, refreshKey } = useFileStore();
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!workspacePath) return;
    loadDir(workspacePath);
  }, [workspacePath, refreshKey]);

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
          className={`flex items-center gap-1 px-1.5 py-[3px] cursor-pointer rounded text-[12px] transition-colors ${
            currentFilePath === node.path
              ? "text-[var(--color-accent)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
          }`}
          style={{ paddingLeft: `${4 + depth * 12}px` }}
          onClick={() => node.isDirectory ? toggleExpand(node.path) : onFileClick(node.path, node.name)}
        >
          <span className="text-[9px] w-3 shrink-0 opacity-50">
            {node.isDirectory ? (expandedDirs.has(node.path) ? "▾" : "▸") : ""}
          </span>
          <span className="truncate">{node.name}</span>
        </div>
        {node.isDirectory && expandedDirs.has(node.path) && node.children && renderNodes(node.children, depth + 1)}
      </div>
    ));

  if (fileTree.length === 0) {
    return <p className="text-[11px] text-[var(--color-text-secondary)] px-1.5 py-3 text-center">空</p>;
  }

  return <div>{renderNodes(fileTree)}</div>;
}
