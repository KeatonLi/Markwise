import { useEditorStore } from "../../stores/editorStore";
import { useAutoSave } from "../../hooks/useAutoSave";

function IconGear() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
    </svg>
  );
}

interface StatusBarProps {
  onOpenSettings: () => void;
}

export function StatusBar({ onOpenSettings }: StatusBarProps) {
  const wordCount = useEditorStore((s) => s.wordCount);
  const lineCount = useEditorStore((s) => s.lineCount);
  const { showAutoSaveIndicator } = useAutoSave();

  return (
    <div className="flex items-center justify-between px-3 py-1 glass border-t border-[var(--color-border)] text-[11px] text-[var(--color-text-secondary)] select-none">
      <div className="flex items-center gap-3">
        <button className="btn-ghost" title="AI 设置" onClick={onOpenSettings}>
          <IconGear />
        </button>
        <span>字数 {wordCount}</span>
        <span>行 {lineCount}</span>
        {showAutoSaveIndicator && (
          <span className="text-[var(--color-accent)] transition-opacity duration-300">已保存</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span>Markdown</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
