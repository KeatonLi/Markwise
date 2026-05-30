import { create } from "zustand";

export type Theme = "light" | "dark";
export type AutoSaveInterval = 1 | 3 | 5 | 10 | 0;

interface SettingsState {
  theme: Theme;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  autoSaveInterval: AutoSaveInterval;
  aiApiKey: string;
  aiEndpoint: string;
  aiModel: string;
  setTheme: (theme: Theme) => void;
  setFontFamily: (font: string) => void;
  setFontSize: (size: number) => void;
  setLineHeight: (height: number) => void;
  setAutoSaveInterval: (interval: AutoSaveInterval) => void;
  setAIApiKey: (key: string) => void;
  setAIEndpoint: (url: string) => void;
  setAIModel: (model: string) => void;
  persist: () => void;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem("markwise_settings");
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

const saved = loadSettings();

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: saved.theme || "light",
  fontFamily: saved.fontFamily || "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
  fontSize: saved.fontSize || 16,
  lineHeight: saved.lineHeight || 1.8,
  autoSaveInterval: saved.autoSaveInterval ?? 3,
  aiApiKey: saved.aiApiKey || "",
  aiEndpoint: saved.aiEndpoint || "",
  aiModel: saved.aiModel || "gpt-4o",
  setTheme: (theme) => { set({ theme }); get().persist(); },
  setFontFamily: (fontFamily) => { set({ fontFamily }); get().persist(); },
  setFontSize: (fontSize) => { set({ fontSize }); get().persist(); },
  setLineHeight: (lineHeight) => { set({ lineHeight }); get().persist(); },
  setAutoSaveInterval: (autoSaveInterval) => { set({ autoSaveInterval }); get().persist(); },
  setAIApiKey: (aiApiKey) => { set({ aiApiKey }); get().persist(); },
  setAIEndpoint: (aiEndpoint) => { set({ aiEndpoint }); get().persist(); },
  setAIModel: (aiModel) => { set({ aiModel }); get().persist(); },
  persist: () => {
    const s = get();
    localStorage.setItem("markwise_settings", JSON.stringify({
      theme: s.theme,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      autoSaveInterval: s.autoSaveInterval,
      aiApiKey: s.aiApiKey,
      aiEndpoint: s.aiEndpoint,
      aiModel: s.aiModel,
    }));
  },
}));
