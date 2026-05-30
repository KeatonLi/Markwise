import { create } from "zustand";

interface EditorState {
  content: string;
  markdownContent: string;
  isDirty: boolean;
  wordCount: number;
  lineCount: number;
  setContent: (content: string) => void;
  setMarkdownContent: (content: string) => void;
  setDirty: (dirty: boolean) => void;
  setWordCount: (count: number) => void;
  setLineCount: (count: number) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  content: "",
  markdownContent: "",
  isDirty: false,
  wordCount: 0,
  lineCount: 0,
  setContent: (content) => set({ content }),
  setMarkdownContent: (content) => set({ markdownContent: content }),
  setDirty: (dirty) => set({ isDirty: dirty }),
  setWordCount: (count) => set({ wordCount: count }),
  setLineCount: (count) => set({ lineCount: count }),
}));
