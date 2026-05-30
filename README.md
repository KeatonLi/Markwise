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
# 克隆项目
git clone <repo-url> && cd Markwise

# 安装前端依赖
npm install

# 启动开发模式（热更新）
npm run tauri dev

# 仅启动前端（浏览器预览）
npm run dev
```

## 项目结构

```
Markwise/
├── src/                          # React 前端
│   ├── components/
│   │   ├── layout/               # AppShell, Toolbar, Sidebar, StatusBar
│   │   ├── editor/               # TipTap 编辑器, AI 右键菜单
│   │   ├── files/                # 文件树组件
│   │   ├── settings/             # 设置页面（通用/编辑器/外观/AI）
│   │   ├── welcome/              # 欢迎页
│   │   └── shared/               # Toast 通知
│   ├── stores/                   # Zustand 状态管理
│   ├── hooks/                    # useTheme, useAutoSave
│   ├── lib/                      # AI 服务, 文件系统, 主题工具
│   └── types/                    # TS 类型定义
├── src-tauri/                    # Rust 后端
│   └── src/
│       ├── commands/file.rs      # 文件 I/O 命令
│       ├── menu.rs               # 系统菜单
│       └── lib.rs                # 插件注册
└── docs/superpowers/             # 设计文档和实现计划
```

## 打包发布

### Windows

```bash
# 生成 .msi 安装包
npm run tauri build

# 输出位置: src-tauri/target/release/bundle/msi/
```

### macOS

```bash
# 生成 .dmg
npm run tauri build

# 输出位置: src-tauri/target/release/bundle/dmg/
```

### 仅生成便携版（免安装）

```bash
# 调试版
npm run tauri build -- --debug

# 可执行文件: src-tauri/target/debug/markwise.exe
```

### 自定义打包配置

编辑 `src-tauri/tauri.conf.json` 中的 `bundle` 字段：

```json
{
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ]
  }
}
```

**注意**：正式发布前请替换 `src-tauri/icons/` 中的占位图标为实际应用图标。

## AI 配置

1. 启动应用后按 `Ctrl+,` 打开设置
2. 进入 **AI** 标签页
3. 选择模型提供商（OpenAI / Claude / 自定义）
4. 填入 API Key
5. 点击 **测试连接** 确认可用

支持任意兼容 OpenAI Chat Completions API 的接口，例如：
- OpenAI 官方
- Anthropic 官方
- Azure OpenAI
- 本地 Ollama / LM Studio（配置自定义端点 `http://localhost:11434/v1`）

## 快捷键

| 快捷键 | 功能 |
|---|---|
| `Ctrl+N` | 新建文件 |
| `Ctrl+O` | 打开文件 |
| `Ctrl+Shift+O` | 打开文件夹 |
| `Ctrl+S` | 保存 |
| `Ctrl+,` | 设置 |
| `Ctrl+B` | 切换侧边栏 |
| `Ctrl+Shift+T` | 切换主题 |

## License

MIT
