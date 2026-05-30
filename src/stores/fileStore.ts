import { create } from "zustand";

export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

interface FileState {
  workspacePath: string | null;
  currentFilePath: string | null;
  currentFileName: string | null;
  fileTree: FileNode[];
  recentWorkspaces: string[];
  setWorkspace: (path: string) => void;
  setCurrentFile: (path: string, name: string) => void;
  setFileTree: (tree: FileNode[]) => void;
  addRecentWorkspace: (path: string) => void;
}

export const useFileStore = create<FileState>((set) => ({
  workspacePath: null,
  currentFilePath: null,
  currentFileName: null,
  fileTree: [],
  recentWorkspaces: [],
  setWorkspace: (path) => set({ workspacePath: path }),
  setCurrentFile: (path, name) => set({ currentFilePath: path, currentFileName: name }),
  setFileTree: (tree) => set({ fileTree: tree }),
  addRecentWorkspace: (path) =>
    set((state) => {
      const filtered = state.recentWorkspaces.filter((p) => p !== path);
      return { recentWorkspaces: [path, ...filtered].slice(0, 10) };
    }),
}));
