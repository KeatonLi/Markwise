import { create } from "zustand";

export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

interface RecentEntry {
  path: string;
  name: string;
  isFolder: boolean;
  timestamp: number;
}

function loadRecent(): RecentEntry[] {
  try { const raw = localStorage.getItem("markwise_recent"); return raw ? JSON.parse(raw) : []; }
  catch { return []; }
}
function saveRecent(entries: RecentEntry[]) {
  localStorage.setItem("markwise_recent", JSON.stringify(entries.slice(0, 20)));
}

interface FileState {
  workspacePath: string | null;
  currentFilePath: string | null;
  currentFileName: string | null;
  fileTree: FileNode[];
  recentEntries: RecentEntry[];
  refreshKey: number;
  setWorkspace: (path: string) => void;
  setCurrentFile: (path: string, name: string) => void;
  setFileTree: (tree: FileNode[]) => void;
  addRecent: (path: string, name: string, isFolder: boolean) => void;
  loadRecent: () => void;
  refresh: () => void;
}

export const useFileStore = create<FileState>((set) => ({
  workspacePath: null,
  currentFilePath: null,
  currentFileName: null,
  fileTree: [],
  recentEntries: [],
  refreshKey: 0,
  setWorkspace: (path) => set({ workspacePath: path }),
  setCurrentFile: (path, name) => set({ currentFilePath: path, currentFileName: name }),
  setFileTree: (tree) => set({ fileTree: tree }),
  addRecent: (path, name, isFolder) =>
    set((state) => {
      const filtered = state.recentEntries.filter((e) => e.path !== path);
      const entries = [{ path, name, isFolder, timestamp: Date.now() }, ...filtered].slice(0, 20);
      saveRecent(entries);
      return { recentEntries: entries };
    }),
  loadRecent: () => set({ recentEntries: loadRecent() }),
  refresh: () => set((s) => ({ refreshKey: s.refreshKey + 1 })),
}));
