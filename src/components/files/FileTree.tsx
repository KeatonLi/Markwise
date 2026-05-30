import { useEffect, useState } from "react";
import { useFileStore } from "../../stores/fileStore";
import type { FileNode } from "../../stores/fileStore";
import { listDir, readFile } from "../../lib/fs";
import { useEditorStore } from "../../stores/editorStore";

interface FileTreeProps {
  onFileClick: (path: string, name: string) => void;
}

export function FileTree({ onFileClick }: FileTreeProps) {
  const { workspacePath, fileTree, currentFilePath, setFileTree } = useFileStore();
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspacePath) return;
    loadDir(workspacePath);
  }, [workspacePath]);

  const loadDir = async (dirPath: string) => {
    try {
      setError(null);
      const entries = await listDir(dirPath);
      const tree: FileNode[] = entries.map((e) => ({
        name: e.name,
        path: e.path,
        isDirectory: e.is_directory,
      }));
      setFileTree(tree);
    } catch (e) {
      setError(String(e));
    }
  };

  const toggleExpand = async (dirPath: string) => {
    const next = new Set(expandedDirs);
    if (next.has(dirPath)) {
      next.delete(dirPath);
    } else {
      next.add(dirPath);
      try {
        const entries = await listDir(dirPath);
        const children: FileNode[] = entries.map((e) => ({
          name: e.name,
          path: e.path,
          isDirectory: e.is_directory,
        }));
        const updateChildren = (nodes: FileNode[]): FileNode[] =>
          nodes.map((n) => {
            if (n.path === dirPath) return { ...n, children };
            if (n.children) return { ...n, children: updateChildren(n.children) };
            return n;
          });
        setFileTree(updateChildren(fileTree));
      } catch {
        // 忽略子目录加载失败
      }
    }
    setExpandedDirs(next);
  };

  const renderNodes = (nodes: FileNode[], depth: number = 0) => {
    return nodes.map((node) => (
      <div key={node.path}>
        <div
          className={`flex items-center gap-1 px-2 py-0.5 cursor-pointer rounded text-sm hover:bg-black/5 dark:hover:bg-white/5 ${
            currentFilePath === node.path ? "bg-[var(--color-selection)]" : ""
          }`}
          style={{ paddingLeft: `${8 + depth * 16}px` }}
          onClick={() => {
            if (node.isDirectory) {
              toggleExpand(node.path);
            } else {
              onFileClick(node.path, node.name);
            }
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            // 右键菜单预留，后续任务实现重命名/删除
          }}
        >
          <span className="text-xs w-4 text-center shrink-0">
            {node.isDirectory ? (expandedDirs.has(node.path) ? "▾" : "▸") : ""}
          </span>
          <span className="truncate">{node.name}</span>
        </div>
        {node.isDirectory && expandedDirs.has(node.path) && node.children && (
          <>{renderNodes(node.children, depth + 1)}</>
        )}
      </div>
    ));
  };

  if (error) {
    return <p className="text-xs text-red-500 p-2">{error}</p>;
  }

  if (fileTree.length === 0) {
    return <p className="text-xs text-[var(--color-text-secondary)] p-2">文件夹为空</p>;
  }

  return <div className="text-sm">{renderNodes(fileTree)}</div>;
}
