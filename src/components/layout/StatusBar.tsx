import { useEditorStore } from "../../stores/editorStore";
import { useAutoSave } from "../../hooks/useAutoSave";

/* Proper gear SVG: outer ring with teeth, inner circle */
function GearIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  );
}

interface StatusBarProps { onOpenSettings: () => void; }

export function StatusBar({ onOpenSettings }: StatusBarProps) {
  const wordCount = useEditorStore((s) => s.wordCount);
  const lineCount = useEditorStore((s) => s.lineCount);
  const { showAutoSaveIndicator } = useAutoSave();

  return (
    <div className="flex items-center justify-between px-3 py-1 glass border-t border-[var(--color-border)] text-[11px] text-[var(--color-text-secondary)] select-none">
      <div className="flex items-center gap-3">
        <button className="btn-ghost" title="AI 设置" onClick={onOpenSettings}>
          <GearIcon />
        </button>
        <span>字数 {wordCount}</span>
        <span>行 {lineCount}</span>
        {showAutoSaveIndicator && <span className="text-[var(--color-accent)]">已保存</span>}
      </div>
      <span>Markdown</span>
    </div>
  );
}
