import { create } from "zustand";

export type Theme = "light" | "dark";
export type AutoSaveInterval = 1 | 3 | 5 | 10 | 0;
export type AIProvider = "openai" | "anthropic" | "custom";
export type Language = "zh" | "en";

interface SettingsState {
  theme: Theme;
  language: Language;
  defaultWorkspace: string | null;
  openLastWorkspace: boolean;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  tabSize: 2 | 4;
  autoSaveInterval: AutoSaveInterval;
  aiProvider: AIProvider;
  aiApiKey: string;
  aiEndpoint: string;
  aiModel: string;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
  setDefaultWorkspace: (path: string | null) => void;
  setOpenLastWorkspace: (open: boolean) => void;
  setFontFamily: (font: string) => void;
  setFontSize: (size: number) => void;
  setLineHeight: (height: number) => void;
  setTabSize: (size: 2 | 4) => void;
  setAutoSaveInterval: (interval: AutoSaveInterval) => void;
  setAIProvider: (provider: AIProvider) => void;
  setAIApiKey: (key: string) => void;
  setAIEndpoint: (url: string) => void;
  setAIModel: (model: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: "light",
  language: "zh",
  defaultWorkspace: null,
  openLastWorkspace: true,
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSize: 16,
  lineHeight: 1.8,
  tabSize: 2,
  autoSaveInterval: 3,
  aiProvider: "openai",
  aiApiKey: "",
  aiEndpoint: "",
  aiModel: "gpt-4o",
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  setDefaultWorkspace: (path) => set({ defaultWorkspace: path }),
  setOpenLastWorkspace: (open) => set({ openLastWorkspace: open }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  setFontSize: (fontSize) => set({ fontSize }),
  setLineHeight: (lineHeight) => set({ lineHeight }),
  setTabSize: (tabSize) => set({ tabSize }),
  setAutoSaveInterval: (autoSaveInterval) => set({ autoSaveInterval }),
  setAIProvider: (aiProvider) => set({ aiProvider }),
  setAIApiKey: (aiApiKey) => set({ aiApiKey }),
  setAIEndpoint: (aiEndpoint) => set({ aiEndpoint }),
  setAIModel: (aiModel) => set({ aiModel }),
}));
