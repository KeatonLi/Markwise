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
