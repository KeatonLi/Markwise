# Markwise v0.1.0 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建 AI-first 的 WYSIWYG Markdown 桌面编辑器，对标 Typora 即时渲染体验 + 选中文本右键 AI 辅助。

**Architecture:** Tauri v2 桌面壳（Rust 后端负责文件 I/O、系统菜单、窗口管理）+ React 18 前端（TipTap 编辑器引擎 + Zustand 状态管理 + Vercel AI SDK 流式 AI）+ Tailwind CSS v4 亮/暗双主题。

**Tech Stack:** Tauri v2, React 18, TypeScript, TipTap (ProseMirror), Zustand, Vercel AI SDK, Tailwind CSS v4, Radix UI, highlight.js

---

## 文件结构总览

```
src-tauri/
  Cargo.toml
  tauri.conf.json
  src/
    main.rs                 # Tauri 入口
    lib.rs                   # 命令注册
    commands/
      mod.rs
      file.rs               # 文件 I/O 命令（读/写/列表/重命名/删除）
    menu.rs                  # 系统菜单构建

src/
  main.tsx                   # React 入口
  App.tsx                    # 根组件，布局壳
  index.css                  # Tailwind + 主题 CSS 变量
  stores/
    editorStore.ts           # 编辑器状态（内容、脏标记、光标）
    fileStore.ts             # 文件/工作区状态（当前文件、文件树、工作区路径）
    settingsStore.ts         # 设置状态（主题、编辑器偏好、AI 配置）
    aiStore.ts               # AI 状态（流式内容、加载、错误）
  components/
    layout/
      AppShell.tsx           # 三栏主布局
      Toolbar.tsx            # 顶部工具栏
      StatusBar.tsx          # 底部状态栏
      Sidebar.tsx            # 侧边栏容器（文件树 + 折叠控制）
    editor/
      MarkdownEditor.tsx     # TipTap 编辑器封装
      extensions.ts          # TipTap 扩展集合
      AIContextMenu.tsx      # 右键 AI 浮动菜单
    files/
      FileTree.tsx           # 文件树组件
    settings/
      SettingsDialog.tsx     # 设置对话框壳
      GeneralSettings.tsx    # 通用设置标签页
      EditorSettings.tsx     # 编辑器设置标签页
      AppearanceSettings.tsx # 外观设置标签页
      AISettings.tsx         # AI 设置标签页
    welcome/
      WelcomePage.tsx        # 欢迎页
    shared/
      Toast.tsx              # Toast 通知组件
  hooks/
    useAutoSave.ts           # 自动保存逻辑
    useTheme.ts              # 主题切换管理
  lib/
    ai.ts                    # AI 服务封装（Vercel AI SDK）
    fs.ts                    # Tauri 文件系统调用封装
    theme.ts                 # 主题常量和 CSS 变量定义
  types/
    index.ts                 # 共享类型定义
```

---

## Phase 1: 项目脚手架

### Task 1: 初始化 Tauri v2 + React + TypeScript 项目

**Files:**
- Create: `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`, `src-tauri/src/lib.rs`
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- Create: `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: 创建 Tauri v2 项目**

Run:
```bash
cd /d/programs/Markwise
npm create tauri-app@latest . -- --template react-ts --manager npm
```
选择 React + TypeScript 模板，确认生成 `package.json`、`src-tauri/`、`index.html` 等文件。

- [ ] **Step 2: 验证项目生成**

Run:
```bash
ls src-tauri/Cargo.toml src-tauri/tauri.conf.json src-tauri/src/main.rs
ls package.json vite.config.ts index.html src/App.tsx
```

**校验标准**: 以上 8 个文件全部存在。

- [ ] **Step 3: 安装前端依赖**

Run:
```bash
cd /d/programs/Markwise
npm install
```

**校验标准**: `npm install` 无错误退出，`node_modules/` 目录存在，`package-lock.json` 存在。

- [ ] **Step 4: 安装附加依赖**

Run:
```bash
cd /d/programs/Markwise
npm install @tauri-apps/api @tauri-apps/plugin-fs @tauri-apps/plugin-dialog @tauri-apps/plugin-shell zustand ai @ai-sdk/openai @ai-sdk/anthropic
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-markdown @tiptap/extension-code-block-lowlight @tiptap/extension-table @tiptap/extension-task-list @tiptap/extension-image @tiptap/extension-link @tiptap/extension-placeholder lowlight
npm install @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-select @radix-ui/react-switch @radix-ui/react-toggle @radix-ui/react-context-menu
npm install -D tailwindcss @tailwindcss/vite
```

**校验标准**: 检查 `package.json` 中 `dependencies` 包含以上所有包。

- [ ] **Step 5: 配置 Tauri 插件权限**

Create `src-tauri/capabilities/default.json`:
```json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Default capability",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "fs:default",
    "fs:allow-read",
    "fs:allow-write",
    "fs:allow-exists",
    "fs:allow-mkdir",
    "fs:allow-remove",
    "fs:allow-rename",
    "fs:allow-read-dir",
    "dialog:default",
    "dialog:allow-open",
    "dialog:allow-save",
    "dialog:allow-ask",
    "dialog:allow-confirm",
    "shell:default"
  ]
}
```

**校验标准**: 文件创建成功，JSON 格式有效。

- [ ] **Step 6: 验证编译**

Run:
```bash
cd /d/programs/Markwise
npm run tauri build -- --debug 2>&1 | tail -20
```

**校验标准**: 编译无错误，生成 `src-tauri/target/debug/markwise.exe`（Windows）或 `.app`（macOS）。

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Tauri v2 + React + TypeScript project with all dependencies"
```

---

### Task 2: 配置 Tailwind CSS v4 和基础样式

**Files:**
- Modify: `vite.config.ts`
- Modify: `src/index.css`
- Create: `src/lib/theme.ts`

- [ ] **Step 1: 配置 Vite + Tailwind**

Modify `vite.config.ts`:
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
```

**校验标准**: `vite.config.ts` 包含 `tailwindcss()` 插件导入和使用。

- [ ] **Step 2: 编写主题 CSS 变量和 Tailwind 指令**

Modify `src/index.css`:
```css
@import "tailwindcss";

@theme {
  /* 亮色主题 (默认) */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F3F3F3;
  --color-bg-code: #F5F5F5;
  --color-text-primary: #1A1A1A;
  --color-text-heading: #000000;
  --color-accent: #007ACC;
  --color-accent-hover: #005A9E;
  --color-selection: #ADD6FF;
  --color-border: #E5E5E5;
  --color-bg-menu: #FFFFFF;
  --color-text-secondary: #666666;
  --color-bg-statusbar: #F3F3F3;
  --color-bg-toast: #333333;
  --color-text-toast: #FFFFFF;
}

/* 暗色主题 */
.dark {
  --color-bg-primary: #2D2D2D;
  --color-bg-secondary: #252525;
  --color-bg-code: #1E1E1E;
  --color-text-primary: #CCCCCC;
  --color-text-heading: #FFFFFF;
  --color-accent: #C08A5E;
  --color-accent-hover: #A0724A;
  --color-selection: #4A3728;
  --color-border: #404040;
  --color-bg-menu: #333333;
  --color-text-secondary: #999999;
  --color-bg-statusbar: #252525;
  --color-bg-toast: #555555;
  --color-text-toast: #FFFFFF;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
  overflow: hidden;
}

/* TipTap 编辑器基础样式 */
.ProseMirror {
  outline: none;
  min-height: 100%;
  padding: 2rem 4rem;
  font-size: 16px;
  line-height: 1.8;
}

.ProseMirror h1 { font-size: 2em; font-weight: 700; color: var(--color-text-heading); margin: 0.67em 0; }
.ProseMirror h2 { font-size: 1.5em; font-weight: 600; color: var(--color-text-heading); margin: 0.75em 0; }
.ProseMirror h3 { font-size: 1.17em; font-weight: 600; color: var(--color-text-heading); margin: 0.83em 0; }
.ProseMirror p { margin: 0.5em 0; }
.ProseMirror code { background: var(--color-bg-code); padding: 0.2em 0.4em; border-radius: 3px; font-size: 0.9em; }
.ProseMirror pre { background: var(--color-bg-code); padding: 1em; border-radius: 6px; overflow-x: auto; }
.ProseMirror pre code { background: none; padding: 0; }
.ProseMirror blockquote { border-left: 3px solid var(--color-accent); padding-left: 1em; margin-left: 0; color: var(--color-text-secondary); }
.ProseMirror ul, .ProseMirror ol { padding-left: 1.5em; }
.ProseMirror a { color: var(--color-accent); text-decoration: underline; }
.ProseMirror img { max-width: 100%; height: auto; }
.ProseMirror table { border-collapse: collapse; width: 100%; }
.ProseMirror th, .ProseMirror td { border: 1px solid var(--color-border); padding: 0.5em 1em; }
.ProseMirror th { background: var(--color-bg-secondary); }
.ProseMirror ::selection { background: var(--color-selection); }
```

**校验标准**: 文件包含所有 CSS 变量定义、亮/暗两组完整变量、TipTap 基础样式。

- [ ] **Step 3: 编写主题工具函数**

Create `src/lib/theme.ts`:
```typescript
export type Theme = "light" | "dark";

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function getSystemTheme(): Theme {
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}
```

**校验标准**: 导出 `applyTheme` 和 `getSystemTheme` 两个函数。

- [ ] **Step 4: 验证样式**

Run:
```bash
cd /d/programs/Markwise
npm run dev &
sleep 3
curl -s http://localhost:1420 | head -20
kill %1 2>/dev/null
```

**校验标准**: `npm run dev` 启动无错误，curl 返回 HTML 页面。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Tailwind CSS v4 config, theme CSS variables, and base editor styles"
```

---

## Phase 2: 布局壳和主题

### Task 3: AppShell 三栏布局 + 工具栏 + 状态栏

**Files:**
- Create: `src/components/layout/AppShell.tsx`
- Create: `src/components/layout/Toolbar.tsx`
- Create: `src/components/layout/StatusBar.tsx`
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/stores/editorStore.ts`
- Create: `src/stores/fileStore.ts`
- Create: `src/stores/settingsStore.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 editorStore**

Create `src/stores/editorStore.ts`:
```typescript
import { create } from "zustand";

interface EditorState {
  content: string;
  isDirty: boolean;
  wordCount: number;
  lineCount: number;
  setContent: (content: string) => void;
  setDirty: (dirty: boolean) => void;
  setWordCount: (count: number) => void;
  setLineCount: (count: number) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  content: "",
  isDirty: false,
  wordCount: 0,
  lineCount: 0,
  setContent: (content) => set({ content }),
  setDirty: (dirty) => set({ isDirty: dirty }),
  setWordCount: (count) => set({ wordCount: count }),
  setLineCount: (count) => set({ lineCount: count }),
}));
```

**校验标准**: 导出 `useEditorStore`，包含 `content`、`isDirty`、`wordCount`、`lineCount` 四个状态。

- [ ] **Step 2: 创建 fileStore**

Create `src/stores/fileStore.ts`:
```typescript
import { create } from "zustand";

interface FileNode {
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
```

**校验标准**: 导出 `useFileStore`，包含工作区路径、当前文件、文件树、最近工作区等状态。

- [ ] **Step 3: 创建 settingsStore**

Create `src/stores/settingsStore.ts`:
```typescript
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
```

**校验标准**: 导出 `useSettingsStore`，包含所有设置项和对应的 setter。

- [ ] **Step 4: 创建 Toolbar**

Create `src/components/layout/Toolbar.tsx`:
```typescript
import { useFileStore } from "../../stores/fileStore";

export function Toolbar() {
  const currentFileName = useFileStore((s) => s.currentFileName);
  const workspacePath = useFileStore((s) => s.workspacePath);

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="新建">
          📄
        </button>
      </div>
      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}` : "未打开工作区"}
      </div>
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="主题切换" id="theme-toggle">
          🌓
        </button>
      </div>
    </div>
  );
}
```

**校验标准**: 组件渲染工具栏，显示工作区路径和当前文件名。

- [ ] **Step 5: 创建 StatusBar**

Create `src/components/layout/StatusBar.tsx`:
```typescript
import { useEditorStore } from "../../stores/editorStore";

export function StatusBar() {
  const wordCount = useEditorStore((s) => s.wordCount);
  const lineCount = useEditorStore((s) => s.lineCount);

  return (
    <div className="flex items-center justify-between px-3 py-0.5 border-t border-[var(--color-border)] bg-[var(--color-bg-statusbar)] text-xs text-[var(--color-text-secondary)] select-none">
      <div className="flex items-center gap-3">
        <span>字数: {wordCount}</span>
        <span>行: {lineCount}</span>
      </div>
      <div className="flex items-center gap-3">
        <span>Markdown</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
```

**校验标准**: 状态栏显示字数和行数为 0，格式信息 Markdown / UTF-8。

- [ ] **Step 6: 创建 Sidebar 壳**

Create `src/components/layout/Sidebar.tsx`:
```typescript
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
        {/* FileTree 组件将在后续任务中放置 */}
        <p className="text-xs text-[var(--color-text-secondary)] p-2">请打开一个文件夹</p>
      </div>
    </div>
  );
}
```

**校验标准**: 侧边栏可折叠/展开，折叠后显示 `>` 按钮，展开后显示 "请打开一个文件夹" 提示。

- [ ] **Step 7: 创建 AppShell 主布局**

Create `src/components/layout/AppShell.tsx`:
```typescript
import { Toolbar } from "./Toolbar";
import { StatusBar } from "./StatusBar";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-screen">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-[var(--color-bg-primary)]">
          {children}
        </main>
      </div>
      <StatusBar />
    </div>
  );
}
```

**校验标准**: AppShell 渲染 Toolbar + Sidebar + 内容区 + StatusBar 四层结构。

- [ ] **Step 8: 修改 App.tsx 使用 AppShell**

Modify `src/App.tsx`:
```typescript
import { AppShell } from "./components/layout/AppShell";

function App() {
  return (
    <AppShell>
      <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
        <p>打开一个 Markdown 文件或文件夹以开始写作</p>
      </div>
    </AppShell>
  );
}

export default App;
```

**校验标准**: 启动应用后，浏览器/devtools 显示 Toolbar、侧边栏、内容区占位文本、状态栏，无控制台错误。

- [ ] **Step 9: 验证布局**

Run:
```bash
cd /d/programs/Markwise
npm run tauri dev 2>&1 &
TAURI_PID=$!
sleep 8
# 手动检查: 窗口是否显示完整的四层布局
kill $TAURI_PID 2>/dev/null
```

**校验标准**: 窗口正常打开，Toolbar 在顶部，Sidebar 在左侧可折叠，StatusBar 在底部显示 "字数: 0 行: 0 Markdown UTF-8"，中间显示占位文本。

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add AppShell layout with Toolbar, Sidebar, StatusBar, and three Zustand stores"
```

---

### Task 4: 主题切换功能

**Files:**
- Create: `src/hooks/useTheme.ts`
- Modify: `src/components/layout/Toolbar.tsx`

- [ ] **Step 1: 创建 useTheme hook**

Create `src/hooks/useTheme.ts`:
```typescript
import { useEffect } from "react";
import { useSettingsStore, Theme } from "../stores/settingsStore";
import { applyTheme } from "../lib/theme";

export function useTheme() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
  };

  return { theme, toggle };
}
```

**校验标准**: `toggle()` 切换 `theme` 值，`applyTheme` 被调用，DOM 上 `dark` class 随之切换。

- [ ] **Step 2: 更新 Toolbar 添加主题切换按钮**

Modify `src/components/layout/Toolbar.tsx`:
```typescript
import { useFileStore } from "../../stores/fileStore";
import { useTheme } from "../../hooks/useTheme";

export function Toolbar() {
  const currentFileName = useFileStore((s) => s.currentFileName);
  const workspacePath = useFileStore((s) => s.workspacePath);
  const { toggle } = useTheme();

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="新建">
          📄
        </button>
      </div>
      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}` : "未打开工作区"}
      </div>
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="主题切换" onClick={toggle}>
          🌓
        </button>
      </div>
    </div>
  );
}
```

**校验标准**: 点击主题切换按钮后，页面背景和文字颜色切换为暗色主题的 `#2D2D2D` 和 `#CCCCCC`。

- [ ] **Step 3: 更新 App.tsx 初始化主题**

Modify `src/App.tsx`:
```typescript
import { AppShell } from "./components/layout/AppShell";
import { useTheme } from "./hooks/useTheme";

function App() {
  useTheme();

  return (
    <AppShell>
      <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
        <p>打开一个 Markdown 文件或文件夹以开始写作</p>
      </div>
    </AppShell>
  );
}

export default App;
```

**校验标准**: 初始化时自动应用 settingsStore 中的默认主题（亮色）。

- [ ] **Step 4: 验证主题切换**

手动验证流程:
1. `npm run tauri dev` 启动应用
2. 点击工具栏 🌓 按钮
3. 确认背景变为 `#2D2D2D`，文字变为 `#CCCCCC`
4. 再次点击，确认恢复白色背景
5. 刷新页面后主题保持（通过检查 DOM 上 `dark` class 或背景色确认）

**校验标准**: 点击按钮后颜色立即切换，无闪烁，侧边栏/状态栏同步切换。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add light/dark theme toggle with CSS variables"
```

---

## Phase 3: 文件系统后端

### Task 5: Rust 文件 I/O 命令

**Files:**
- Create: `src-tauri/src/commands/mod.rs`
- Create: `src-tauri/src/commands/file.rs`
- Modify: `src-tauri/src/lib.rs`

- [ ] **Step 1: 创建 commands 模块**

Create `src-tauri/src/commands/mod.rs`:
```rust
pub mod file;
```

**校验标准**: 文件存在，`pub mod file;` 声明。

- [ ] **Step 2: 实现文件 I/O 命令**

Create `src-tauri/src/commands/file.rs`:
```rust
use std::fs;
use std::path::PathBuf;

#[tauri::command]
pub fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("读取文件失败: {}", e))
}

#[tauri::command]
pub fn write_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, &content).map_err(|e| format!("保存文件失败: {}", e))
}

#[tauri::command]
pub fn list_dir(path: String) -> Result<Vec<FileEntry>, String> {
    let entries = fs::read_dir(&path).map_err(|e| format!("读取目录失败: {}", e))?;
    let mut result = Vec::new();

    for entry in entries {
        let entry = entry.map_err(|e| format!("读取条目失败: {}", e))?;
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        let is_dir = path.is_dir();
        let is_md = name.ends_with(".md") || name.ends_with(".markdown");

        // 只显示目录和 .md 文件
        if is_dir || is_md {
            result.push(FileEntry {
                name,
                path: path.to_string_lossy().to_string(),
                is_directory: is_dir,
            });
        }
    }

    // 排序：目录在前，然后按名称
    result.sort_by(|a, b| {
        b.is_directory
            .cmp(&a.is_directory)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });

    Ok(result)
}

#[derive(serde::Serialize, Clone)]
pub struct FileEntry {
    name: String,
    path: String,
    is_directory: bool,
}

#[tauri::command]
pub fn create_file(path: String) -> Result<(), String> {
    if PathBuf::from(&path).exists() {
        return Err("文件已存在".to_string());
    }
    fs::write(&path, "").map_err(|e| format!("创建文件失败: {}", e))
}

#[tauri::command]
pub fn create_dir(path: String) -> Result<(), String> {
    fs::create_dir(&path).map_err(|e| format!("创建目录失败: {}", e))
}

#[tauri::command]
pub fn delete_path(path: String) -> Result<(), String> {
    let p = PathBuf::from(&path);
    if p.is_dir() {
        fs::remove_dir_all(&path).map_err(|e| format!("删除目录失败: {}", e))
    } else {
        fs::remove_file(&path).map_err(|e| format!("删除文件失败: {}", e))
    }
}

#[tauri::command]
pub fn rename_path(old_path: String, new_path: String) -> Result<(), String> {
    fs::rename(&old_path, &new_path).map_err(|e| format!("重命名失败: {}", e))
}

#[tauri::command]
pub fn file_exists(path: String) -> bool {
    PathBuf::from(&path).exists()
}
```

**校验标准**: 9 个 Tauri 命令全部定义：`read_file`、`write_file`、`list_dir`、`create_file`、`create_dir`、`delete_path`、`rename_path`、`file_exists`。

- [ ] **Step 3: 在 lib.rs 中注册命令**

Modify `src-tauri/src/lib.rs`:
```rust
mod commands;

use commands::file;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            file::read_file,
            file::write_file,
            file::list_dir,
            file::create_file,
            file::create_dir,
            file::delete_path,
            file::rename_path,
            file::file_exists,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

**校验标准**: `invoke_handler` 包含所有 8 个命令的注册。

- [ ] **Step 4: 编译验证**

Run:
```bash
cd /d/programs/Markwise
npm run tauri build -- --debug 2>&1 | tail -10
```

**校验标准**: Rust 编译成功，无错误。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Rust file I/O commands (read, write, list, create, delete, rename)"
```

---

### Task 6: 前端文件系统调用封装

**Files:**
- Create: `src/lib/fs.ts`
- Create: `src/types/index.ts`

- [ ] **Step 1: 创建类型定义**

Create `src/types/index.ts`:
```typescript
export interface FileEntry {
  name: string;
  path: string;
  is_directory: boolean;
  children?: FileEntry[];
}

export interface AIOperation {
  id: string;
  label: string;
  prompt: string;
}

export type AIOperationId = "polish" | "continue" | "summarize" | "tone_formal" | "tone_casual" | "tone_concise" | "tone_detailed" | "fix_grammar";
```

**校验标准**: `FileEntry` 和 `AIOperation` 类型定义。

- [ ] **Step 2: 创建文件系统调用封装**

Create `src/lib/fs.ts`:
```typescript
import { invoke } from "@tauri-apps/api/core";
import type { FileEntry } from "../types";

export async function readFile(path: string): Promise<string> {
  return invoke<string>("read_file", { path });
}

export async function writeFile(path: string, content: string): Promise<void> {
  return invoke<void>("write_file", { path, content });
}

export async function listDir(path: string): Promise<FileEntry[]> {
  return invoke<FileEntry[]>("list_dir", { path });
}

export async function createFile(path: string): Promise<void> {
  return invoke<void>("create_file", { path });
}

export async function createDir(path: string): Promise<void> {
  return invoke<void>("create_dir", { path });
}

export async function deletePath(path: string): Promise<void> {
  return invoke<void>("delete_path", { path });
}

export async function renamePath(oldPath: string, newPath: string): Promise<void> {
  return invoke<void>("rename_path", { oldPath, newPath });
}

export async function fileExists(path: string): Promise<boolean> {
  return invoke<boolean>("file_exists", { path });
}

/** 从完整路径中提取文件名 */
export function getFileName(filePath: string): string {
  const parts = filePath.replace(/\\/g, "/").split("/");
  return parts[parts.length - 1] || filePath;
}

/** 用系统默认应用打开文件 */
export async function openInSystem(path: string): Promise<void> {
  const { open } = await import("@tauri-apps/plugin-shell");
  await open(path);
}
```

**校验标准**: 9 个函数全部导出，每个对应一个 Rust 命令。

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add frontend file system wrapper and type definitions"
```

---

## Phase 4: 编辑器引擎

### Task 7: TipTap Markdown 编辑器集成

**Files:**
- Create: `src/components/editor/extensions.ts`
- Create: `src/components/editor/MarkdownEditor.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 TipTap 扩展配置**

Create `src/components/editor/extensions.ts`:
```typescript
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/extension-markdown";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

export const extensions = [
  StarterKit.configure({
    codeBlock: false, // 使用 CodeBlockLowlight 代替
  }),
  Markdown.configure({
    html: false,
    breaks: true,
    transformPastedText: true,
  }),
  CodeBlockLowlight.configure({ lowlight }),
  Table.configure({ resizable: true }),
  TableRow,
  TableCell,
  TableHeader,
  TaskList,
  TaskItem.configure({ nested: true }),
  Image.configure({ allowBase64: true }),
  Link.configure({ openOnClick: true, autolink: true }),
  Placeholder.configure({ placeholder: "开始写作..." }),
];
```

**校验标准**: 扩展配置包含所有 7 个核心扩展（Markdown、CodeBlockLowlight、Table、TaskList、Image、Link、Placeholder）。

- [ ] **Step 2: 创建 MarkdownEditor 组件**

Create `src/components/editor/MarkdownEditor.tsx`:
```typescript
import { useEditor, EditorContent } from "@tiptap/react";
import { extensions } from "./extensions";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";

interface MarkdownEditorProps {
  content?: string;
  onUpdate?: (markdown: string) => void;
}

export function MarkdownEditor({ content, onUpdate }: MarkdownEditorProps) {
  const setWordCount = useEditorStore((s) => s.setWordCount);
  const setLineCount = useEditorStore((s) => s.setLineCount);
  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeight = useSettingsStore((s) => s.lineHeight);

  const editor = useEditor({
    extensions,
    content: content || "",
    onUpdate: ({ editor }) => {
      const text = editor.state.doc.textContent;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const lines = editor.state.doc.textContent.split("\n").length;

      setWordCount(words);
      setLineCount(lines);

      if (onUpdate) {
        const markdown = editor.storage.markdown?.getMarkdown?.() ?? "";
        onUpdate(markdown);
      }
    },
    editorProps: {
      attributes: {
        style: `font-family: ${fontFamily}; font-size: ${fontSize}px; line-height: ${lineHeight};`,
      },
    },
  });

  // 当外部 content 变化时更新编辑器（如打开新文件）
  if (editor && content !== undefined) {
    const currentMarkdown = editor.storage.markdown?.getMarkdown?.() ?? "";
    if (content !== currentMarkdown && !editor.isFocused) {
      editor.commands.setContent(content);
    }
  }

  return (
    <div className="h-full w-full">
      <EditorContent editor={editor} className="h-full" />
    </div>
  );
}
```

**校验标准**: 组件渲染 TipTap 编辑器，支持输入 Markdown 语法自动转换，更新字数/行数统计。

- [ ] **Step 3: 更新 App.tsx 集成编辑器**

Modify `src/App.tsx`:
```typescript
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { useTheme } from "./hooks/useTheme";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  return (
    <AppShell>
      {currentFilePath ? (
        <MarkdownEditor />
      ) : (
        <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
          <p>打开一个 Markdown 文件或文件夹以开始写作</p>
        </div>
      )}
    </AppShell>
  );
}

export default App;
```

**校验标准**: 未打开文件时显示占位文本，打开文件后显示 TipTap 编辑器。

- [ ] **Step 4: 验证编辑器**

手动验证流程:
1. `npm run tauri dev` 启动应用
2. 编辑器区域显示占位文本 "打开一个 Markdown 文件..."
3. 输入 `# 标题` → 自动转为大号标题字体，颜色为 `#000000`
4. 输入 `**粗体**` → 自动转为粗体
5. 输入 `- [ ] 任务` → 自动转为复选框
6. 状态栏字数/行数实时更新

**校验标准**: 以上 5 种 Markdown 语法全部即时渲染为 WYSIWYG，状态栏统计数据正确。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: integrate TipTap editor with Markdown WYSIWYG rendering"
```

---

## Phase 5: 文件操作

### Task 8: 文件树组件 + 工作区管理

**Files:**
- Create: `src/components/files/FileTree.tsx`
- Modify: `src/components/layout/Sidebar.tsx`
- Modify: `src/stores/fileStore.ts`

- [ ] **Step 1: 创建 FileTree 组件**

Create `src/components/files/FileTree.tsx`:
```typescript
import { useEffect, useState } from "react";
import { useFileStore, FileNode } from "../../stores/fileStore";
import { listDir } from "../../lib/fs";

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
      // 懒加载子目录内容
      try {
        const entries = await listDir(dirPath);
        const children: FileNode[] = entries.map((e) => ({
          name: e.name,
          path: e.path,
          isDirectory: e.is_directory,
        }));
        // 更新文件树中的 children
        const updateChildren = (nodes: FileNode[]): FileNode[] =>
          nodes.map((n) => {
            if (n.path === dirPath) {
              return { ...n, children };
            }
            if (n.children) {
              return { ...n, children: updateChildren(n.children) };
            }
            return n;
          });
        setFileTree(updateChildren(fileTree));
      } catch {
        // 忽略加载失败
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
        >
          <span className="text-xs w-4 text-center">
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
```

- [ ] **Step 1a: 更新 fileStore 的 FileNode 类型以支持 children**

不需要修改，`FileNode` 已经定义了 `children?: FileNode[]`。

**校验标准**: FileTree 组件渲染文件树，点击 `.md` 文件触发 `onFileClick`，点击目录展开/折叠。

- [ ] **Step 2: 更新 Sidebar 集成 FileTree**

Modify `src/components/layout/Sidebar.tsx`:
```typescript
import { useState } from "react";
import { FileTree } from "../files/FileTree";
import { useFileStore } from "../../stores/fileStore";
import { readFile } from "../../lib/fs";
import { useEditorStore } from "../../stores/editorStore";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { setCurrentFile, workspacePath } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);

  const handleFileClick = async (path: string, name: string) => {
    try {
      const content = await readFile(path);
      setCurrentFile(path, name);
      setContent(content);
    } catch (e) {
      console.error("打开文件失败:", e);
    }
  };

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
        {workspacePath ? (
          <FileTree onFileClick={handleFileClick} />
        ) : (
          <p className="text-xs text-[var(--color-text-secondary)] p-2">请打开一个文件夹</p>
        )}
      </div>
    </div>
  );
}
```

**校验标准**: 侧边栏在有工作区时显示 FileTree，点击 `.md` 文件在编辑器中打开并显示内容。

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add file tree component with directory expansion and file opening"
```

---

### Task 9: 文件操作功能（新建、重命名、删除、打开文件夹）

**Files:**
- Modify: `src/components/layout/Sidebar.tsx`
- Modify: `src/components/layout/Toolbar.tsx`

- [ ] **Step 1: 添加 Toolbar 按钮功能**

Modify `src/components/layout/Toolbar.tsx`:
```typescript
import { useFileStore } from "../../stores/fileStore";
import { useTheme } from "../../hooks/useTheme";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";
import { fileExists, readFile } from "../../lib/fs";
import { useEditorStore } from "../../stores/editorStore";

export function Toolbar() {
  const { currentFileName, workspacePath, setWorkspace, setCurrentFile } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);
  const { toggle } = useTheme();

  const handleOpenFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      setWorkspace(selected);
    }
  };

  const handleOpenFile = async () => {
    const selected = await tauriOpen({
      multiple: false,
      title: "打开 Markdown 文件",
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
    });
    if (selected && typeof selected === "string") {
      const content = await readFile(selected);
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setCurrentFile(selected, name);
      setContent(content);
    }
  };

  const handleNewFile = async () => {
    // 如果有工作区，在工作区下新建；否则弹窗选择路径
    const basePath = workspacePath || ".";
    const name = `未命名${Date.now()}.md`;
    const importPath = `${basePath.replace(/\\/g, "/")}/${name}`;
    try {
      const { writeFile } = await import("../../lib/fs");
      await writeFile(importPath, "");
      setCurrentFile(importPath, name);
      setContent("");
    } catch (e) {
      console.error("创建文件失败:", e);
    }
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="新建" onClick={handleNewFile}>
          📄
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="打开文件" onClick={handleOpenFile}>
          📂
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="打开文件夹" onClick={handleOpenFolder}>
          📁
        </button>
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="保存" onClick={() => {}}>
          💾
        </button>
      </div>
      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}` : "未打开工作区"}
      </div>
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="主题切换" onClick={toggle}>
          🌓
        </button>
      </div>
    </div>
  );
}
```

**校验标准**: 新建按钮创建 `.md` 文件并打开；打开文件按钮通过系统文件选择器选择 `.md` 文件；打开文件夹按钮设置工作区。

- [ ] **Step 2: 添加右键菜单支持（文件树节点）**

Modify `src/components/files/FileTree.tsx`，在文件/目录节点上添加右键菜单：

在 FileTree.tsx 的 `renderNodes` 中的最外层 `div` 上添加：
```typescript
onContextMenu={(e) => {
  e.preventDefault();
  // 右键菜单功能将在后续 task 中完善
  console.log("右键:", node.name);
}}
```

暂不实现完整的右键菜单逻辑，先埋点。

**校验标准**: 文件树节点上右键时阻止默认菜单，控制台输出文件名。

- [ ] **Step 3: 编译验证**

Run:
```bash
cd /d/programs/Markwise
npm run build 2>&1 | tail -10
```

**校验标准**: TypeScript 编译无错误。

- [ ] **Step 4: 验证文件操作**

手动验证流程:
1. 启动应用，点击 📁 按钮选择文件夹 → 文件树显示内容
2. 点击 📄 按钮 → 创建新文件并在编辑器中打开
3. 点击 📂 按钮 → 系统文件选择器打开，选择 `.md` 文件后在编辑器中显示
4. 文件树中点击 `.md` 文件 → 编辑器中打开

**校验标准**: 以上 4 步全部正常工作，无控制台错误。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add file operations (new, open file, open folder)"
```

---

### Task 10: 保存功能

**Files:**
- Modify: `src/components/layout/Toolbar.tsx`
- Create: `src/hooks/useAutoSave.ts`

- [ ] **Step 1: 添加手动保存按钮功能**

Modify `src/components/layout/Toolbar.tsx`，将保存按钮的 `onClick` 补充完整：

```typescript
const handleSave = async () => {
  const path = useFileStore.getState().currentFilePath;
  if (!path) {
    // 另存为
    const selected = await import("@tauri-apps/plugin-dialog").then((m) =>
      m.save({ title: "保存文件", filters: [{ name: "Markdown", extensions: ["md"] }] })
    );
    if (selected) {
      const { writeFile } = await import("../../lib/fs");
      const { getMarkdown } = editor?.storage?.markdown || {};
      const content = getMarkdown ? getMarkdown() : "";
      await writeFile(selected, content);
    }
    return;
  }
  // 直接保存
  try {
    const content = editor?.storage?.markdown?.getMarkdown?.() ?? "";
    const { writeFile } = await import("../../lib/fs");
    await writeFile(path, content);
    useEditorStore.getState().setDirty(false);
    // 显示保存成功 toast
  } catch (e) {
    console.error("保存失败:", e);
  }
};
```

但这需要访问 editor 实例。更好的做法是将 markdown 内容存到 store 中，或者让 MarkdownEditor 暴露一个 ref。

让我重新设计。在 MarkdownEditor 的 `onUpdate` 中已经调用 `onUpdate(markdown)` 回调。让我在 App 层用一个 ref 或 store 来保存最新的 markdown。

实际上更简单的方案：直接在 editorStore 中增加一个 `markdownContent` 字段，在 MarkdownEditor 的 onUpdate 中更新。

- [ ] **Step 1a: 更新 editorStore 增加 markdownContent**

Modify `src/stores/editorStore.ts`，增加：
```typescript
markdownContent: string;
setMarkdownContent: (content: string) => void;
```

完整代码：
```typescript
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
```

**校验标准**: `useEditorStore` 包含 `markdownContent` 和 `setMarkdownContent`。

- [ ] **Step 1b: 更新 MarkdownEditor 的 onUpdate**

Modify `src/components/editor/MarkdownEditor.tsx`，在 `onUpdate` 中增加 `setMarkdownContent(markdown)` 调用：

```typescript
import { useEditor, EditorContent } from "@tiptap/react";
import { extensions } from "./extensions";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";

interface MarkdownEditorProps {
  content?: string;
}

export function MarkdownEditor({ content }: MarkdownEditorProps) {
  const { setWordCount, setLineCount, setMarkdownContent, setDirty } = useEditorStore();
  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeight = useSettingsStore((s) => s.lineHeight);

  const editor = useEditor({
    extensions,
    content: content || "",
    onUpdate: ({ editor }) => {
      const text = editor.state.doc.textContent;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const lines = text.split("\n").length;

      setWordCount(words);
      setLineCount(lines);
      setDirty(true);

      const markdown = editor.storage.markdown?.getMarkdown?.() ?? "";
      setMarkdownContent(markdown);
    },
    editorProps: {
      attributes: {
        style: `font-family: ${fontFamily}; font-size: ${fontSize}px; line-height: ${lineHeight};`,
      },
    },
  });

  if (editor && content !== undefined) {
    const currentMarkdown = editor.storage.markdown?.getMarkdown?.() ?? "";
    if (content !== currentMarkdown && !editor.isFocused) {
      editor.commands.setContent(content);
    }
  }

  return (
    <div className="h-full w-full">
      <EditorContent editor={editor} className="h-full" />
    </div>
  );
}
```

**校验标准**: 编辑后 `editorStore.markdownContent` 实时更新。

- [ ] **Step 2: 实现保存按钮**

Modify `src/components/layout/Toolbar.tsx`，替换 `handleSave`：

```typescript
const handleSave = async () => {
  const path = useFileStore.getState().currentFilePath;
  const content = useEditorStore.getState().markdownContent;

  if (!path) {
    // 另存为：弹出保存对话框
    try {
      const { save } = await import("@tauri-apps/plugin-dialog");
      const selected = await save({
        title: "保存文件",
        filters: [{ name: "Markdown", extensions: ["md"] }],
      });
      if (selected) {
        const { writeFile } = await import("../../lib/fs");
        await writeFile(selected, content);
        const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
        setCurrentFile(selected, name);
        useEditorStore.getState().setDirty(false);
      }
    } catch (e) {
      console.error("保存失败:", e);
    }
    return;
  }

  try {
    const { writeFile } = await import("../../lib/fs");
    await writeFile(path, content);
    useEditorStore.getState().setDirty(false);
    showSaveIndicator();
  } catch (e) {
    console.error("保存失败:", e);
    alert(`保存失败: ${e}`);
  }
};
```

并在 Toolbar 顶部加入 `useState` 用于显示保存指示器：

```typescript
const [saveVisible, setSaveVisible] = useState(false);

const showSaveIndicator = () => {
  setSaveVisible(true);
  setTimeout(() => setSaveVisible(false), 2000);
};
```

在 Toolbar JSX 中添加保存状态指示：
```tsx
{saveVisible && (
  <span className="text-xs text-green-600 dark:text-green-400">已保存 ✓</span>
)}
```

- [ ] **Step 3: 验证保存功能**

手动验证:
1. 打开一个 `.md` 文件，编辑内容
2. 点击保存按钮 → 状态栏或工具栏短暂显示 "已保存 ✓"
3. 关闭并用文本编辑器打开原文件 → 确认内容已更新
4. 新建文件（无路径），编辑，点击保存 → 弹出另存为对话框

**校验标准**: 以上 4 步全部正常。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add save functionality with save-as dialog and indicator"
```

---

### Task 11: 自动保存

**Files:**
- Create: `src/hooks/useAutoSave.ts`
- Modify: `src/components/layout/StatusBar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 useAutoSave hook**

Create `src/hooks/useAutoSave.ts`:
```typescript
import { useEffect, useRef, useState } from "react";
import { useEditorStore } from "../stores/editorStore";
import { useFileStore } from "../stores/fileStore";
import { useSettingsStore } from "../stores/settingsStore";
import { writeFile } from "../lib/fs";

export function useAutoSave() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showIndicator, setShowIndicator] = useState(false);
  const indicatorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markdownContent = useEditorStore((s) => s.markdownContent);
  const isDirty = useEditorStore((s) => s.isDirty);
  const setDirty = useEditorStore((s) => s.setDirty);
  const currentFilePath = useFileStore((s) => s.currentFilePath);
  const autoSaveInterval = useSettingsStore((s) => s.autoSaveInterval);

  useEffect(() => {
    // 如果关闭自动保存 或 没有修改 或 没有文件路径，不启动定时器
    if (autoSaveInterval === 0 || !isDirty || !currentFilePath) {
      return;
    }

    const intervalMs = autoSaveInterval * 1000;

    timerRef.current = setTimeout(async () => {
      try {
        await writeFile(currentFilePath, markdownContent);
        setDirty(false);
        // 显示保存指示器
        setShowIndicator(true);
        if (indicatorTimerRef.current) clearTimeout(indicatorTimerRef.current);
        indicatorTimerRef.current = setTimeout(() => setShowIndicator(false), 2000);
      } catch (e) {
        console.error("自动保存失败:", e);
      }
    }, intervalMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [markdownContent, isDirty, currentFilePath, autoSaveInterval]);

  return { showAutoSaveIndicator: showIndicator };
}
```

**校验标准**: 
- 编辑后 3 秒自动保存
- 无修改时不触发保存
- 无文件路径时不触发保存
- `autoSaveInterval === 0` 时不触发保存
- 保存后 `showAutoSaveIndicator` 为 true，2 秒后变 false

- [ ] **Step 2: 更新 App.tsx 使用 useAutoSave**

Modify `src/App.tsx`:
```typescript
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  useAutoSave();
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  return (
    <AppShell>
      {currentFilePath ? (
        <MarkdownEditor />
      ) : (
        <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
          <p>打开一个 Markdown 文件或文件夹以开始写作</p>
        </div>
      )}
    </AppShell>
  );
}

export default App;
```

**校验标准**: 使用 `useAutoSave()` hook。

- [ ] **Step 3: 更新 StatusBar 显示自动保存指示器**

Modify `src/components/layout/StatusBar.tsx`:
```typescript
import { useEditorStore } from "../../stores/editorStore";
import { useAutoSave } from "../../hooks/useAutoSave";

export function StatusBar() {
  const wordCount = useEditorStore((s) => s.wordCount);
  const lineCount = useEditorStore((s) => s.lineCount);
  const { showAutoSaveIndicator } = useAutoSave();

  return (
    <div className="flex items-center justify-between px-3 py-0.5 border-t border-[var(--color-border)] bg-[var(--color-bg-statusbar)] text-xs text-[var(--color-text-secondary)] select-none">
      <div className="flex items-center gap-3">
        <span>字数: {wordCount}</span>
        <span>行: {lineCount}</span>
        {showAutoSaveIndicator && (
          <span className="text-green-600 dark:text-green-400">已保存 ✓</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span>Markdown</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
```

**校验标准**: 自动保存后状态栏短暂显示 "已保存 ✓"，2 秒后消失。

- [ ] **Step 4: 验证自动保存**

手动验证:
1. 打开 `.md` 文件，修改内容
2. 停止输入，等待 3 秒 → 状态栏短暂显示 "已保存 ✓"
3. 用文本编辑器打开文件确认内容已更新
4. 在设置中将间隔改为 5 秒 → 修改后等 5 秒自动保存
5. 将间隔设为 0（关闭）→ 修改后不会自动保存

**校验标准**: 以上 5 个场景全部正确。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add auto-save with configurable interval and status indicator"
```

---

## Phase 6: 欢迎页和设置

### Task 12: 欢迎页

**Files:**
- Create: `src/components/welcome/WelcomePage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 WelcomePage 组件**

Create `src/components/welcome/WelcomePage.tsx`:
```typescript
import { useState, useEffect } from "react";
import { useFileStore } from "../../stores/fileStore";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";
import { readFile, fileExists } from "../../lib/fs";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";

export function WelcomePage() {
  const { recentWorkspaces, setWorkspace, setCurrentFile, addRecentWorkspace } = useFileStore();
  const setContent = useEditorStore((s) => s.setContent);
  const openLastWorkspace = useSettingsStore((s) => s.openLastWorkspace);
  const defaultWorkspace = useSettingsStore((s) => s.defaultWorkspace);

  const handleOpenFolder = async () => {
    const selected = await tauriOpen({ directory: true, multiple: false, title: "选择工作区文件夹" });
    if (selected && typeof selected === "string") {
      setWorkspace(selected);
      addRecentWorkspace(selected);
    }
  };

  const handleOpenFile = async () => {
    const selected = await tauriOpen({
      multiple: false,
      title: "打开 Markdown 文件",
      filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
    });
    if (selected && typeof selected === "string") {
      const content = await readFile(selected);
      const name = selected.replace(/\\/g, "/").split("/").pop() || selected;
      setCurrentFile(selected, name);
      setContent(content);
    }
  };

  const handleNewFile = async () => {
    // 创建一个临时路径的新文件
    const name = `未命名${Date.now()}.md`;
    // 如果设置了默认工作区，在其中创建
    if (defaultWorkspace) {
      const path = `${defaultWorkspace.replace(/\\/g, "/")}/${name}`;
      const { writeFile } = await import("../../lib/fs");
      await writeFile(path, "");
      setCurrentFile(path, name);
      setContent("");
      setWorkspace(defaultWorkspace);
      return;
    }
    // 否则直接打开空白编辑器
    setCurrentFile("", name);
    setContent("");
  };

  const handleOpenWorkspace = async (path: string) => {
    const exists = await fileExists(path);
    if (exists) {
      setWorkspace(path);
      addRecentWorkspace(path);
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold text-[var(--color-text-heading)] mb-2">Markwise</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-8">
          AI-first Markdown 编辑器
        </p>

        <div className="flex gap-3 justify-center mb-8">
          <button
            className="px-4 py-2 bg-[var(--color-accent)] text-white rounded-md hover:bg-[var(--color-accent-hover)] text-sm"
            onClick={handleNewFile}
          >
            新建文件
          </button>
          <button
            className="px-4 py-2 border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-sm"
            onClick={handleOpenFile}
          >
            打开文件
          </button>
          <button
            className="px-4 py-2 border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-sm"
            onClick={handleOpenFolder}
          >
            打开文件夹
          </button>
        </div>

        {recentWorkspaces.length > 0 && (
          <div className="text-left">
            <h2 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2 uppercase tracking-wide">
              最近工作区
            </h2>
            <div className="space-y-1">
              {recentWorkspaces.map((p) => (
                <button
                  key={p}
                  className="w-full text-left px-3 py-1.5 text-sm text-[var(--color-text-primary)] rounded hover:bg-black/5 dark:hover:bg-white/5 truncate block"
                  onClick={() => handleOpenWorkspace(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

**校验标准**: 欢迎页显示 Markwise 标题、新建/打开文件/打开文件夹三个按钮、最近工作区列表（如有）。

- [ ] **Step 2: 更新 App.tsx 显示欢迎页**

Modify `src/App.tsx`:
```typescript
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { WelcomePage } from "./components/welcome/WelcomePage";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  useAutoSave();
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  return (
    <AppShell>
      {currentFilePath ? <MarkdownEditor /> : <WelcomePage />}
    </AppShell>
  );
}

export default App;
```

**校验标准**: 未打开文件时显示欢迎页，打开文件后显示编辑器。

- [ ] **Step 3: 验证欢迎页**

手动验证:
1. 启动应用 → 显示欢迎页，有 Markwise 标题和三个按钮
2. 点击 "打开文件夹" → 文件树显示，欢迎页消失
3. 关闭当前文件（设置 currentFilePath 为 null）→ 欢迎页重新显示
4. 最近工作区列表出现

**校验标准**: 以上场景全部正常。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add welcome page with recent workspaces and quick actions"
```

---

### Task 13: 设置页面

**Files:**
- Create: `src/components/settings/SettingsDialog.tsx`
- Create: `src/components/settings/GeneralSettings.tsx`
- Create: `src/components/settings/EditorSettings.tsx`
- Create: `src/components/settings/AppearanceSettings.tsx`
- Create: `src/components/settings/AISettings.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 SettingsDialog 壳**

Create `src/components/settings/SettingsDialog.tsx`:
```typescript
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { GeneralSettings } from "./GeneralSettings";
import { EditorSettings } from "./EditorSettings";
import { AppearanceSettings } from "./AppearanceSettings";
import { AISettings } from "./AISettings";

const tabs = [
  { id: "general", label: "通用" },
  { id: "editor", label: "编辑器" },
  { id: "appearance", label: "外观" },
  { id: "ai", label: "AI" },
] as const;

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState("general");

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] max-h-[80vh] bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg shadow-xl z-50 flex flex-col">
          <Dialog.Title className="text-sm font-semibold px-4 py-3 border-b border-[var(--color-border)]">
            设置
          </Dialog.Title>

          <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="flex flex-1 min-h-0">
            <Tabs.List className="flex flex-col w-36 border-r border-[var(--color-border)] p-2 gap-1">
              {tabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.id}
                  value={tab.id}
                  className={`text-left px-3 py-1.5 text-sm rounded ${
                    activeTab === tab.id
                      ? "bg-[var(--color-accent)] text-white"
                      : "text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <div className="flex-1 p-4 overflow-y-auto">
              <Tabs.Content value="general">
                <GeneralSettings />
              </Tabs.Content>
              <Tabs.Content value="editor">
                <EditorSettings />
              </Tabs.Content>
              <Tabs.Content value="appearance">
                <AppearanceSettings />
              </Tabs.Content>
              <Tabs.Content value="ai">
                <AISettings />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

**校验标准**: 设置对话框打开，4 个标签页正常切换。

- [ ] **Step 2: 创建 GeneralSettings 标签页**

Create `src/components/settings/GeneralSettings.tsx`:
```typescript
import { useSettingsStore } from "../../stores/settingsStore";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";
import * as Switch from "@radix-ui/react-switch";

export function GeneralSettings() {
  const { language, defaultWorkspace, openLastWorkspace, setLanguage, setDefaultWorkspace, setOpenLastWorkspace } =
    useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">通用设置</h3>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">语言</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as "zh" | "en")}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value="zh">中文</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">默认工作区路径</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={defaultWorkspace || ""}
            readOnly
            placeholder="未设置"
            className="flex-1 px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]"
          />
          <button
            className="px-3 py-1.5 text-sm border border-[var(--color-border)] rounded hover:bg-black/5 dark:hover:bg-white/5"
            onClick={async () => {
              const selected = await tauriOpen({ directory: true, multiple: false, title: "选择默认工作区" });
              if (selected && typeof selected === "string") {
                setDefaultWorkspace(selected);
              }
            }}
          >
            选择
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-xs text-[var(--color-text-secondary)]">启动时打开上次工作区</label>
        <Switch.Root
          checked={openLastWorkspace}
          onCheckedChange={setOpenLastWorkspace}
          className="w-9 h-5 rounded-full relative bg-[var(--color-border)] data-[state=checked]:bg-[var(--color-accent)]"
        >
          <Switch.Thumb className="block w-4 h-4 bg-white rounded-full translate-x-0.5 data-[state=checked]:translate-x-[18px] transition-transform" />
        </Switch.Root>
      </div>
    </div>
  );
}
```

**校验标准**: 语言选择、默认工作区路径选择、打开上次工作区开关三个控件正常。

- [ ] **Step 3: 创建 EditorSettings 标签页**

Create `src/components/settings/EditorSettings.tsx`:
```typescript
import { useSettingsStore, AutoSaveInterval } from "../../stores/settingsStore";

export function EditorSettings() {
  const { fontFamily, fontSize, lineHeight, tabSize, autoSaveInterval, setFontFamily, setFontSize, setLineHeight, setTabSize, setAutoSaveInterval } =
    useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">编辑器设置</h3>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">字体</label>
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">系统默认</option>
          <option value="'Microsoft YaHei', sans-serif">微软雅黑</option>
          <option value="'PingFang SC', 'Hiragino Sans GB', sans-serif">苹方</option>
          <option value="'Fira Code', 'Cascadia Code', monospace">Fira Code</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">字号</label>
        <select
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          {[12, 14, 16, 18, 20, 24].map((s) => (
            <option key={s} value={s}>{s}px</option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">行高: {lineHeight}</label>
        <input
          type="range"
          min="1.2"
          max="2.0"
          step="0.1"
          value={lineHeight}
          onChange={(e) => setLineHeight(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">Tab 宽度</label>
        <select
          value={tabSize}
          onChange={(e) => setTabSize(Number(e.target.value) as 2 | 4)}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value={2}>2 空格</option>
          <option value={4}>4 空格</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">自动保存间隔</label>
        <select
          value={autoSaveInterval}
          onChange={(e) => setAutoSaveInterval(Number(e.target.value) as AutoSaveInterval)}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value={1}>1 秒</option>
          <option value={3}>3 秒</option>
          <option value={5}>5 秒</option>
          <option value={10}>10 秒</option>
          <option value={0}>关闭</option>
        </select>
      </div>
    </div>
  );
}
```

**校验标准**: 字体、字号、行高滑块、Tab 宽度、自动保存间隔全部可设置。

- [ ] **Step 4: 创建 AppearanceSettings 标签页**

Create `src/components/settings/AppearanceSettings.tsx`:
```typescript
import { useSettingsStore } from "../../stores/settingsStore";
import { applyTheme } from "../../lib/theme";

export function AppearanceSettings() {
  const { theme, setTheme } = useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">外观设置</h3>

      <div className="flex gap-3">
        <button
          className={`flex-1 p-4 border-2 rounded-lg text-sm ${
            theme === "light"
              ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10"
              : "border-[var(--color-border)]"
          }`}
          onClick={() => { setTheme("light"); applyTheme("light"); }}
        >
          <div className="w-full h-16 bg-white border border-[#E5E5E5] rounded mb-2" />
          <span className="text-[var(--color-text-primary)]">纯白</span>
        </button>

        <button
          className={`flex-1 p-4 border-2 rounded-lg text-sm ${
            theme === "dark"
              ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10"
              : "border-[var(--color-border)]"
          }`}
          onClick={() => { setTheme("dark"); applyTheme("dark"); }}
        >
          <div className="w-full h-16 bg-[#2D2D2D] border border-[#404040] rounded mb-2" />
          <span className="text-[var(--color-text-primary)]">石墨灰</span>
        </button>
      </div>
    </div>
  );
}
```

**校验标准**: 两个主题预览按钮，点击后实时切换主题。

- [ ] **Step 5: 创建 AISettings 标签页**

Create `src/components/settings/AISettings.tsx`:
```typescript
import { useState } from "react";
import { useSettingsStore, AIProvider } from "../../stores/settingsStore";

export function AISettings() {
  const { aiProvider, aiApiKey, aiEndpoint, aiModel, setAIProvider, setAIApiKey, setAIEndpoint, setAIModel } =
    useSettingsStore();
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState("");

  const handleTestConnection = async () => {
    if (!aiApiKey) {
      setTestStatus("error");
      setTestError("请先输入 API Key");
      return;
    }
    setTestStatus("testing");
    setTestError("");

    try {
      // 发送一个简单的测试请求
      const endpoint = aiEndpoint || (aiProvider === "anthropic" ? "https://api.anthropic.com" : "https://api.openai.com");
      const response = await fetch(`${endpoint}/v1/models`, {
        headers: {
          Authorization: `Bearer ${aiApiKey}`,
        },
      });
      if (response.ok) {
        setTestStatus("success");
      } else {
        setTestStatus("error");
        setTestError(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (e) {
      setTestStatus("error");
      setTestError(String(e));
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">AI 设置</h3>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">模型提供商</label>
        <select
          value={aiProvider}
          onChange={(e) => setAIProvider(e.target.value as AIProvider)}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="custom">自定义兼容接口</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">API Key</label>
        <input
          type="password"
          value={aiApiKey}
          onChange={(e) => setAIApiKey(e.target.value)}
          placeholder="sk-..."
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">API 端点 URL（可选）</label>
        <input
          type="text"
          value={aiEndpoint}
          onChange={(e) => setAIEndpoint(e.target.value)}
          placeholder="默认使用官方地址"
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">模型名称</label>
        <input
          type="text"
          value={aiModel}
          onChange={(e) => setAIModel(e.target.value)}
          placeholder={aiProvider === "anthropic" ? "claude-sonnet-4-6" : "gpt-4o"}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          className="px-4 py-1.5 text-sm bg-[var(--color-accent)] text-white rounded hover:bg-[var(--color-accent-hover)] disabled:opacity-50"
          onClick={handleTestConnection}
          disabled={testStatus === "testing"}
        >
          {testStatus === "testing" ? "测试中..." : "测试连接"}
        </button>
        {testStatus === "success" && (
          <span className="text-xs text-green-600 dark:text-green-400">连接成功 ✓</span>
        )}
        {testStatus === "error" && (
          <span className="text-xs text-red-500">{testError}</span>
        )}
      </div>
    </div>
  );
}
```

**校验标准**: 提供商选择、API Key 输入（密文）、端点 URL、模型名称、测试连接按钮全部可用。

- [ ] **Step 6: 在 App 中集成设置对话框**

Modify `src/App.tsx`，添加 SettingsDialog 和快捷键：

```typescript
import { useState, useEffect } from "react";
import { AppShell } from "./components/layout/AppShell";
import { MarkdownEditor } from "./components/editor/MarkdownEditor";
import { WelcomePage } from "./components/welcome/WelcomePage";
import { SettingsDialog } from "./components/settings/SettingsDialog";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileStore } from "./stores/fileStore";

function App() {
  useTheme();
  useAutoSave();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const currentFilePath = useFileStore((s) => s.currentFilePath);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <AppShell>
        {currentFilePath ? <MarkdownEditor /> : <WelcomePage />}
      </AppShell>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}

export default App;
```

**校验标准**: `Ctrl+,` 打开设置对话框，所有 4 个标签页可正常切换和交互。

- [ ] **Step 7: 验证设置页面**

手动验证:
1. `Ctrl+,` 打开设置 → 4 个标签页正常切换
2. 修改字体/字号 → 编辑器立即生效
3. 切换语言 → 界面文字切换
4. 切换主题 → 外观实时变化
5. 修改自动保存间隔 → 自动保存行为改变
6. 输入 API Key 并测试连接 → 显示连接状态
7. 关闭对话框，修改内容持久化（localStorage 或重新打开检查）

**校验标准**: 以上 7 项全部正常。

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add settings dialog with 4 tabs (general, editor, appearance, AI)"
```

---

## Phase 7: AI 集成

### Task 14: AI 服务封装

**Files:**
- Create: `src/lib/ai.ts`
- Create: `src/stores/aiStore.ts`

- [ ] **Step 1: 创建 aiStore**

Create `src/stores/aiStore.ts`:
```typescript
import { create } from "zustand";

export type AIOperationId =
  | "polish"
  | "continue"
  | "summarize"
  | "tone_formal"
  | "tone_casual"
  | "tone_concise"
  | "tone_detailed"
  | "fix_grammar";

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
```

**校验标准**: 导出 `useAIStore`，包含运行状态、流式内容、错误、操作类型的完整状态管理。

- [ ] **Step 2: 创建 AI 服务**

Create `src/lib/ai.ts`:
```typescript
import { useSettingsStore } from "../stores/settingsStore";
import { useAIStore, AIOperationId } from "../stores/aiStore";

const AI_PROMPTS: Record<AIOperationId, string> = {
  polish: "请对以下文本进行润色优化，使其更加流畅、准确、易读，保持原意不变，直接返回润色后的文本，不要加任何解释：\n\n",
  continue: "请从以下文本的结尾处接着往下写，保持相同的风格和语气，直接返回续写内容，不要加任何解释：\n\n",
  summarize: "请对以下文本进行摘要提炼，提取核心要点，精简表达，直接返回摘要内容，不要加任何解释：\n\n",
  fix_grammar: "请修复以下文本中的语法和拼写错误，保持原意不变，直接返回修正后的文本，不要加任何解释：\n\n",
  tone_formal: "请将以下文本改写为更正式的语气，使用更规范的语言表达，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_casual: "请将以下文本改写为更口语化的语气，使用更轻松自然的表达，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_concise: "请将以下文本改写为更简洁的表达，去除冗余内容，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_detailed: "请将以下文本改写为更详细的版本，添加必要的细节和解释，直接返回改写后的文本，不要加任何解释：\n\n",
};

export async function executeAIOperation(selectedText: string, operation: AIOperationId, abortSignal?: AbortSignal): Promise<string> {
  const settings = useSettingsStore.getState();
  const aiStore = useAIStore.getState();

  if (!settings.aiApiKey) {
    throw new Error("请先在设置中配置 API Key");
  }

  const prompt = AI_PROMPTS[operation] + selectedText;
  const isAnthropic = settings.aiProvider === "anthropic";

  let endpoint: string;
  let headers: Record<string, string>;
  let body: Record<string, unknown>;

  if (isAnthropic) {
    endpoint = `${settings.aiEndpoint || "https://api.anthropic.com"}/v1/messages`;
    headers = {
      "Content-Type": "application/json",
      "x-api-key": settings.aiApiKey,
      "anthropic-version": "2023-06-01",
    };
    body = {
      model: settings.aiModel || "claude-sonnet-4-6-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
      stream: true,
    };
  } else {
    endpoint = `${settings.aiEndpoint || "https://api.openai.com"}/v1/chat/completions`;
    headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.aiApiKey}`,
    };
    body = {
      model: settings.aiModel || "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      stream: true,
    };
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: abortSignal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`API 请求失败 (${response.status}): ${errText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");

  const decoder = new TextDecoder();
  let result = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n").filter((l) => l.trim());

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);

          if (isAnthropic) {
            const text = parsed.delta?.text || parsed.content_block?.text || "";
            if (text) {
              result += text;
              aiStore.appendStreamContent(text);
            }
          } else {
            const text = parsed.choices?.[0]?.delta?.content || "";
            if (text) {
              result += text;
              aiStore.appendStreamContent(text);
            }
          }
        } catch {
          // 跳过无法解析的行
        }
      }
    }
  }

  return result;
}
```

**校验标准**: 
- 8 种 AI 操作各有对应的 prompt
- 支持 OpenAI 和 Anthropic 两种 API 格式
- 流式解析 SSE，结果实时追加到 aiStore
- 支持 AbortSignal 中断

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add AI service with 8 operations, streaming support, OpenAI/Anthropic APIs"
```

---

### Task 15: 右键 AI 菜单

**Files:**
- Create: `src/components/editor/AIContextMenu.tsx`
- Modify: `src/components/editor/MarkdownEditor.tsx`

- [ ] **Step 1: 创建 AIContextMenu 组件**

Create `src/components/editor/AIContextMenu.tsx`:
```typescript
import { useState, useRef, useEffect } from "react";
import { useAIStore, AIOperationId } from "../../stores/aiStore";
import { executeAIOperation } from "../../lib/ai";

interface MenuItem {
  id: AIOperationId | "separator";
  label: string;
  children?: { id: AIOperationId; label: string }[];
}

const MENU_ITEMS: MenuItem[] = [
  { id: "polish", label: "润色优化" },
  { id: "continue", label: "续写" },
  { id: "summarize", label: "摘要/提炼" },
  { id: "separator", label: "---" },
  {
    id: "tone_formal",
    label: "改变语气",
    children: [
      { id: "tone_formal", label: "更正式" },
      { id: "tone_casual", label: "更口语化" },
      { id: "tone_concise", label: "更简洁" },
      { id: "tone_detailed", label: "更详细" },
    ],
  },
  { id: "separator", label: "---" },
  { id: "fix_grammar", label: "修复语法/拼写" },
];

interface AIContextMenuProps {
  x: number;
  y: number;
  selectedText: string;
  onClose: () => void;
  onResult: (text: string) => void;
}

export function AIContextMenu({ x, y, selectedText, onClose, onResult }: AIContextMenuProps) {
  const [toneSubmenu, setToneSubmenu] = useState(false);
  const [subX, setSubX] = useState(0);
  const [subY, setSubY] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isRunning, setOperation, reset } = useAIStore();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const handleClick = async (op: AIOperationId) => {
    if (isRunning) return;

    setOperation(op);
    reset();
    // 先重置 streamContent
    useAIStore.getState().setStreamContent("");
    useAIStore.getState().setIsRunning(true);

    const controller = new AbortController();

    try {
      const result = await executeAIOperation(selectedText, op, controller.signal);
      onResult(result);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      useAIStore.getState().setError(String(e));
    } finally {
      useAIStore.getState().setIsRunning(false);
    }

    onClose();
  };

  const handleToneHover = (e: React.MouseEvent) => {
    setToneSubmenu(true);
    setSubX(e.currentTarget.getBoundingClientRect().right);
    setSubY(e.currentTarget.getBoundingClientRect().top);
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] min-w-[180px] py-1 bg-[var(--color-bg-menu)] border border-[var(--color-border)] rounded-md shadow-lg text-sm"
      style={{ left: x, top: y }}
    >
      {MENU_ITEMS.map((item) => {
        if (item.id === "separator") {
          return <div key={`sep-${Math.random()}`} className="my-1 border-t border-[var(--color-border)]" />;
        }
        return (
          <button
            key={item.id}
            className="w-full text-left px-3 py-1.5 hover:bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] flex items-center justify-between"
            onClick={() => {
              if (item.children) return; // 有子菜单的不直接触发
              handleClick(item.id);
            }}
            onMouseEnter={item.children ? handleToneHover : undefined}
            onMouseLeave={() => setToneSubmenu(false)}
          >
            <span>{item.label}</span>
            {item.children && <span className="text-xs text-[var(--color-text-secondary)]">&gt;</span>}
          </button>
        );
      })}

      {/* 改变语气子菜单 */}
      {toneSubmenu && (
        <div
          className="fixed z-[110] min-w-[140px] py-1 bg-[var(--color-bg-menu)] border border-[var(--color-border)] rounded-md shadow-lg text-sm"
          style={{ left: subX, top: subY }}
          onMouseEnter={() => setToneSubmenu(true)}
          onMouseLeave={() => setToneSubmenu(false)}
        >
          {MENU_ITEMS.find((i) => i.label === "改变语气")
            ?.children?.map((child) => (
              <button
                key={child.id}
                className="w-full text-left px-3 py-1.5 hover:bg-[var(--color-accent)]/10 text-[var(--color-text-primary)]"
                onClick={() => handleClick(child.id)}
              >
                {child.label}
              </button>
            ))}
        </div>
      )}

      {isRunning && (
        <div className="px-3 py-1.5 text-xs text-[var(--color-text-secondary)] border-t border-[var(--color-border)] mt-1">
          AI 处理中...
        </div>
      )}
    </div>
  );
}
```

**校验标准**: 
- 右键在正确位置弹出菜单
- 7 个菜单项（含分隔线）渲染正确
- "改变语气" hover 时展开二级子菜单
- 点击外部区域菜单关闭
- AI 处理中显示状态提示

- [ ] **Step 2: 集成到 MarkdownEditor 中**

Modify `src/components/editor/MarkdownEditor.tsx`，添加右键菜单支持：

```typescript
import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { extensions } from "./extensions";
import { AIContextMenu } from "./AIContextMenu";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";

export function MarkdownEditor() {
  const { setWordCount, setLineCount, setMarkdownContent, setDirty, content } = useEditorStore();
  const fontFamily = useSettingsStore((s) => s.fontFamily);
  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeight = useSettingsStore((s) => s.lineHeight);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    selectedText: string;
  } | null>(null);

  const editor = useEditor({
    extensions,
    content: content || "",
    onUpdate: ({ editor }) => {
      const text = editor.state.doc.textContent;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const lines = text.split("\n").length;

      setWordCount(words);
      setLineCount(lines);
      setDirty(true);

      const markdown = editor.storage.markdown?.getMarkdown?.() ?? "";
      setMarkdownContent(markdown);
    },
    editorProps: {
      attributes: {
        style: `font-family: ${fontFamily}; font-size: ${fontSize}px; line-height: ${lineHeight};`,
      },
      handleContextMenu: (view, event) => {
        event.preventDefault();
        const { from, to } = view.state.selection;
        let selectedText = view.state.doc.textBetween(from, to);

        // 如果没有选中文本，尝试获取当前段落
        if (!selectedText.trim()) {
          const $from = view.state.doc.resolve(from);
          const node = $from.parent;
          selectedText = node.textContent;
        }

        if (selectedText.trim()) {
          setContextMenu({
            x: event.clientX,
            y: event.clientY,
            selectedText: selectedText.trim(),
          });
        }
        return true;
      },
    },
  });

  const handleAIResult = (resultText: string) => {
    if (!editor) return;
    const { from, to, empty } = editor.state.selection;
    if (empty) {
      // 没有选中文本时，在光标位置插入
      editor.commands.insertContent(resultText);
    } else {
      // 替换选中文本
      editor.commands.insertContentAt({ from, to }, resultText);
    }
  };

  return (
    <div className="h-full w-full" onContextMenu={(e) => e.preventDefault()}>
      <EditorContent editor={editor} className="h-full" />

      {contextMenu && (
        <AIContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          selectedText={contextMenu.selectedText}
          onClose={() => setContextMenu(null)}
          onResult={handleAIResult}
        />
      )}
    </div>
  );
}
```

去掉原来的 `content?: string` prop 和 `onUpdate?: ...` prop，改用 editorStore 的 content 字段。

同时需要更新 App.tsx，不再传递 content prop。

- [ ] **Step 3: 验证右键 AI 菜单**

手动验证:
1. 在编辑器中选中一段文本
2. 右键 → AI 菜单弹出，位置在鼠标处
3. 点击 "润色优化" → AI 处理中 → 选中文本被替换为润色结果
4. Hover "改变语气" → 二级菜单弹出（更正式/更口语化/更简洁/更详细）
5. 点击空白区域 → 菜单关闭
6. 未配置 API Key 时 → 报错提示

**校验标准**: 以上场景全部正常，流式替换时编辑器不卡顿。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add AI right-click context menu with 8 operations and streaming text replacement"
```

---

## Phase 8: 错误处理和收尾

### Task 16: Toast 通知 + 错误状态处理

**Files:**
- Create: `src/components/shared/Toast.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 Toast 组件和状态**

Create `src/components/shared/Toast.tsx`:
```typescript
import { create } from "zustand";
import { useEffect } from "react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastState {
  toasts: Toast[];
  addToast: (message: string, type: ToastType) => void;
  removeToast: (id: number) => void;
}

let nextId = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (message, type) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-12 right-4 z-[200] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-2 rounded-md shadow-lg text-sm text-white cursor-pointer ${
            toast.type === "success"
              ? "bg-green-600"
              : toast.type === "error"
              ? "bg-red-600"
              : "bg-[var(--color-bg-toast)]"
          }`}
          onClick={() => removeToast(toast.id)}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
```

**校验标准**: Toast 可以添加、自动消失（4 秒）、点击关闭、三种类型颜色不同。

- [ ] **Step 2: 在 App 中集成 Toast**

Modify `src/App.tsx`，添加 `<ToastContainer />`：

在 return 中添加：
```tsx
<ToastContainer />
```

放在 `</AppShell>` 之后。

**校验标准**: 页面底部右下角显示 Toast 容器。

- [ ] **Step 3: 在错误场景中使用 Toast**

更新以下文件以使用 Toast：

**AI 错误处理** — 修改 `src/lib/ai.ts`，在 `catch` 块中使用 toast：
```typescript
} catch (e) {
  if ((e as Error).name === "AbortError") return;
  const msg = String(e);
  useAIStore.getState().setError(msg);
  // Toast 提示
  const { addToast } = await import("../components/shared/Toast");
  addToast(`AI 处理失败: ${msg}`, "error");
}
```

**文件保存错误** — 修改 `src/components/layout/Toolbar.tsx` 的 `handleSave`：
```typescript
} catch (e) {
  const { addToast } = await import("../components/shared/Toast");
  addToast(`保存失败: ${e}`, "error");
}
```

**文件打开错误** — 修改 `src/components/layout/Sidebar.tsx` 的 `handleFileClick`：
```typescript
} catch (e) {
  const { addToast } = await import("../components/shared/Toast");
  addToast(`打开文件失败: ${e}`, "error");
}
```

- [ ] **Step 4: 验证错误处理**

手动验证:
1. 不配置 API Key 时使用 AI → 右下角弹出红色 Toast "AI 处理失败: 请先在设置中配置 API Key"
2. 尝试保存到只读目录 → Toast 显示保存失败
3. 打开不存在的文件 → Toast 显示错误

**校验标准**: 以上场景全部有 Toast 提示，应用不崩溃，编辑内容不丢失。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add toast notifications for AI errors, file save errors, and file open errors"
```

---

### Task 17: 系统菜单和快捷键

**Files:**
- Create: `src-tauri/src/menu.rs`
- Modify: `src-tauri/src/lib.rs`

- [ ] **Step 1: 创建系统菜单**

Create `src-tauri/src/menu.rs`:
```rust
use tauri::menu::{MenuBuilder, SubmenuBuilder, MenuItemBuilder};

pub fn build_menu(app: &tauri::AppHandle) -> Result<tauri::menu::Menu<tauri::Wry>, tauri::Error> {
    let file_menu = SubmenuBuilder::new(app, "文件")
        .item(&MenuItemBuilder::with_id("new", "新建").accelerator("CmdOrCtrl+N").build(app)?)
        .item(&MenuItemBuilder::with_id("open", "打开文件").accelerator("CmdOrCtrl+O").build(app)?)
        .item(&MenuItemBuilder::with_id("open_folder", "打开文件夹").accelerator("CmdOrCtrl+Shift+O").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("save", "保存").accelerator("CmdOrCtrl+S").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("settings", "设置").accelerator("CmdOrCtrl+,").build(app)?)
        .separator()
        .quit()
        .build()?;

    let edit_menu = SubmenuBuilder::new(app, "编辑")
        .undo()
        .redo()
        .separator()
        .cut()
        .copy()
        .paste()
        .select_all()
        .build()?;

    let view_menu = SubmenuBuilder::new(app, "视图")
        .item(&MenuItemBuilder::with_id("toggle_sidebar", "切换侧边栏").accelerator("CmdOrCtrl+B").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("toggle_theme", "切换主题").accelerator("CmdOrCtrl+Shift+T").build(app)?)
        .build()?;

    let help_menu = SubmenuBuilder::new(app, "帮助")
        .about()
        .build()?;

    let menu = MenuBuilder::new(app)
        .item(&file_menu)
        .item(&edit_menu)
        .item(&view_menu)
        .item(&help_menu)
        .build()?;

    Ok(menu)
}
```

**校验标准**: 菜单包含文件/编辑/视图/帮助 4 个子菜单，快捷键正确。

- [ ] **Step 2: 注册菜单**

Modify `src-tauri/src/lib.rs`:
```rust
mod commands;
mod menu;

use commands::file;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let menu = menu::build_menu(&app.handle())?;
            app.set_menu(menu)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            file::read_file,
            file::write_file,
            file::list_dir,
            file::create_file,
            file::create_dir,
            file::delete_path,
            file::rename_path,
            file::file_exists,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

**校验标准**: 应用启动时显示系统菜单。

- [ ] **Step 3: 编译验证**

Run:
```bash
cd /d/programs/Markwise
npm run tauri build -- --debug 2>&1 | tail -10
```

**校验标准**: 编译成功，无错误。

- [ ] **Step 4: 手动验证系统菜单**

1. 启动应用 → 窗口顶部显示文件/编辑/视图/帮助菜单
2. `Ctrl+N` → 新建文件
3. `Ctrl+O` → 打开文件对话框
4. `Ctrl+S` → 保存
5. `Ctrl+B` → 切换侧边栏

**校验标准**: 菜单和快捷键全部正常工作。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add system menu bar with keyboard shortcuts (File, Edit, View, Help)"
```

---

### Task 18: 最终集成测试和收尾

**Files:** 无新文件，验证整个应用

- [ ] **Step 1: 完整功能测试清单**

逐项验证：
1. 启动应用 → 欢迎页正常显示
2. 打开文件夹 → 文件树显示 `.md` 文件
3. 点击 `.md` 文件 → 编辑器中打开，内容正确
4. 输入 Markdown 语法 → WYSIWYG 实时渲染
5. 状态栏字数/行数实时更新
6. `Ctrl+S` 保存 → 文件内容更新
7. 停止输入 3 秒 → 自动保存
8. 主题切换 → 亮/暗正确切换
9. `Ctrl+,` 设置页 → 4 个标签页可操作
10. 选中文本右键 → AI 菜单弹出
11. AI 润色操作 → 选中文本被替换为润色后内容
12. AI 错误处理 → Toast 提示

**校验标准**: 以上 12 项全部通过。

- [ ] **Step 2: 修复发现的问题**

**校验标准**: 无遗留的已知问题。

- [ ] **Step 3: 最终 commit**

```bash
git add -A
git commit -m "feat: complete Markwise v0.1.0 – AI-first WYSIWYG Markdown editor"
```

---

## 量化校验标准汇总

| 阶段 | 任务 | 校验标准 |
|---|---|---|
| P1 | Task 1 脚手架 | 8 个核心文件存在，`npm install` 无错误，`tauri build --debug` 编译成功 |
| P1 | Task 2 样式 | CSS 变量包含亮/暗两组各 12 个变量，TipTap 编辑器基础样式完整 |
| P2 | Task 3 布局 | AppShell 渲染 4 层结构，Store 各含 4 个以上状态字段 |
| P2 | Task 4 主题 | 点击切换后背景色切换 `#FFFFFF` ↔ `#2D2D2D`，无闪烁 |
| P3 | Task 5 Rust 命令 | 9 个命令全部注册，Rust 编译成功，list_dir 排序正确（目录在前） |
| P3 | Task 6 FS 封装 | 9 个 TS 函数全部导出，类型定义完整 |
| P4 | Task 7 编辑器 | 5 种 Markdown 语法即时渲染，状态栏统计准确 |
| P5 | Task 8 文件树 | 文件树显示 `.md` 文件和目录，目录可展开/折叠，点击文件打开编辑器 |
| P5 | Task 9 文件操作 | 新建/打开文件/打开文件夹 3 个操作全部可用 |
| P5 | Task 10 保存 | 手动保存更新文件内容，新建文件弹出另存为对话框 |
| P5 | Task 11 自动保存 | 编辑后等 3 秒自动保存，间隔可调（1/3/5/10/关闭），状态栏显示 "已保存 ✓" |
| P6 | Task 12 欢迎页 | 显示 3 个按钮 + 最近工作区列表 |
| P6 | Task 13 设置 | `Ctrl+,` 打开，4 个标签页可操作，设置即时生效 |
| P7 | Task 14 AI 服务 | 8 种操作 prompt，OpenAI + Anthropic 两套 API 格式，流式 SSE 解析 |
| P7 | Task 15 AI 菜单 | 右键弹出 7 个菜单项，"改变语气" 二级子菜单，流式替换选中文本 |
| P8 | Task 16 Toast | 错误/成功提示右下角弹出，4 秒自动消失，3 种颜色 |
| P8 | Task 17 系统菜单 | 文件/编辑/视图/帮助 4 个子菜单，快捷键可用 |
| P8 | Task 18 集成测试 | 12 项测试清单全部通过 |
