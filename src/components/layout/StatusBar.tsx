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
