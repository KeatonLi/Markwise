import { useState, useRef, useEffect } from "react";
import type { AIOperationId } from "../../types";
import { useAIStore } from "../../stores/aiStore";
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
  const [subPosition, setSubPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const { isRunning, reset } = useAIStore();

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

    useAIStore.getState().setOperation(op);
    useAIStore.getState().reset();
    useAIStore.getState().setStreamContent("");
    useAIStore.getState().setIsRunning(true);

    const controller = new AbortController();

    try {
      const result = await executeAIOperation(selectedText, op, controller.signal);
      onResult(result);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      const msg = String(e);
      useAIStore.getState().setError(msg);
    } finally {
      useAIStore.getState().setIsRunning(false);
    }

    onClose();
  };

  const handleToneHover = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setToneSubmenu(true);
    setSubPosition({ x: rect.right, y: rect.top });
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] min-w-[180px] py-1 bg-[var(--color-bg-menu)] border border-[var(--color-border)] rounded-md shadow-lg text-sm"
      style={{ left: x, top: y }}
    >
      {MENU_ITEMS.map((item) => {
        if (item.id === "separator") {
          return <div key={Math.random().toString(36).slice(2)} className="my-1 border-t border-[var(--color-border)]" />;
        }
        return (
          <button
            key={item.id}
            className="w-full text-left px-3 py-1.5 hover:bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] flex items-center justify-between"
            onClick={() => {
              if (item.children) return;
              handleClick(item.id as AIOperationId);
            }}
            onMouseEnter={item.children ? handleToneHover : undefined}
            onMouseLeave={() => setToneSubmenu(false)}
          >
            <span>{item.label}</span>
            {item.children && <span className="text-xs text-[var(--color-text-secondary)]">&gt;</span>}
          </button>
        );
      })}

      {toneSubmenu && (
        <div
          className="fixed z-[110] min-w-[140px] py-1 bg-[var(--color-bg-menu)] border border-[var(--color-border)] rounded-md shadow-lg text-sm"
          style={{ left: subPosition.x, top: subPosition.y }}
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
