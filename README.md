# Markwise

AI-first WYSIWYG Markdown 编辑器，对标 Typora 即时渲染体验，深度融合 AI 写作辅助。

## 技术栈

Tauri v2 + React 18 + TypeScript + TipTap (ProseMirror) + Zustand + Tailwind CSS v4

## 开发环境要求

- **Node.js** >= 18
- **Rust** >= 1.70（通过 [rustup](https://rustup.rs/) 安装）
- **Windows**: 需要 [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)（Windows 10+ 已内置）
- **macOS**: Xcode Command Line Tools

## 快速开始

```bash
# 安装前端依赖
npm install

# 启动开发模式（热更新）
npm run tauri dev

# 仅启动前端（浏览器预览）
npm run dev
```

## 打包发布

### 本地打包

```bash
npm run tauri build
# Windows: src-tauri/target/release/bundle/msi/
# macOS:   src-tauri/target/release/bundle/dmg/
```

### GitHub Actions 自动发布

推送带版本号的 tag 即可自动触发构建和 Release：

```bash
git tag v0.1.0
git push origin v0.1.0
```

GitHub Actions 会自动构建 Windows (.msi/.exe) 和 macOS (.dmg) 安装包，并发布到 Release 页面。

### 质量检查

```bash
npm run check   # TypeScript + Vite + Rust 全量检查
npm run lint    # ESLint
npm run fmt     # Prettier 格式化
```

## AI 设置

1. 点击右下角状态栏齿轮图标
2. 填入 API Key（OpenAI 协议）
3. 可选：自定义 API 端点（支持 Ollama / LM Studio 等）
4. 点击"测试连接"确认可用

## 快捷键

| 快捷键 | 功能 |
|---|---|
| `Ctrl+N` | 新建文件 |
| `Ctrl+O` | 打开文件 |
| `Ctrl+Shift+O` | 打开文件夹 |
| `Ctrl+S` | 保存 |
| `Ctrl+B` | 切换侧边栏 |
| `Ctrl+Shift+T` | 切换主题 |

## License

MIT
