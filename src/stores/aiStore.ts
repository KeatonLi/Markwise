import { create } from "zustand";
import type { AIOperationId } from "../types";

interface AIState {
  isRunning: boolean;
  streamContent: string;
  error: string | null;
  operation: AIOperationId | null;
  setIsRunning: (running: boolean) => void;
  setStreamContent: (content: string) => void;
  appendStreamContent: (chunk: string) => void;
  setError: (error: string | null) => void;
  setOperation: (op: AIOperationId | null) => void;
  reset: () => void;
}

export const useAIStore = create<AIState>((set) => ({
  isRunning: false,
  streamContent: "",
  error: null,
  operation: null,
  setIsRunning: (running) => set({ isRunning: running }),
  setStreamContent: (content) => set({ streamContent: content }),
  appendStreamContent: (chunk) =>
    set((state) => ({ streamContent: state.streamContent + chunk })),
  setError: (error) => set({ error }),
  setOperation: (operation) => set({ operation }),
  reset: () =>
    set({ isRunning: false, streamContent: "", error: null, operation: null }),
}));
