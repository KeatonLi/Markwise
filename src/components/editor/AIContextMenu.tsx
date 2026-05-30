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
  { id: "tone_formal", label: "改变语气", children: [
    { id: "tone_formal", label: "更正式" }, { id: "tone_casual", label: "更口语化" }, { id: "tone_concise", label: "更简洁" }, { id: "tone_detailed", label: "更详细" },
  ]},
  { id: "separator", label: "---" },
  { id: "fix_grammar", label: "修复语法/拼写" },
];

interface Props { x: number; y: number; selectedText: string; onClose: () => void; onResult: (text: string) => void; }

export function AIContextMenu({ x, y, selectedText, onClose, onResult }: Props) {
  const [toneSubmenu, setToneSubmenu] = useState(false);
  const [subPos, setSubPos] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const { isRunning } = useAIStore();

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);

  const handleClick = async (op: AIOperationId) => {
    if (isRunning) return;
    useAIStore.getState().setOperation(op);
    useAIStore.getState().reset();
    useAIStore.getState().setStreamContent("");
    useAIStore.getState().setIsRunning(true);
    const ctrl = new AbortController();
    try { const r = await executeAIOperation(selectedText, op, ctrl.signal); onResult(r); }
    catch (e) { if ((e as Error).name !== "AbortError") useAIStore.getState().setError(String(e)); }
    finally { useAIStore.getState().setIsRunning(false); }
    onClose();
  };

  return (
    <div ref={menuRef}
      className="fixed z-[100] min-w-[170px] py-1.5 glass-strong border border-[var(--color-border)] rounded-xl shadow-xl text-[13px]"
      style={{ left: Math.min(x, window.innerWidth - 190), top: Math.min(y, window.innerHeight - 320) }}>
      {MENU_ITEMS.map((item) => {
        if (item.id === "separator") return <div key={Math.random().toString(36)} className="my-1 border-t border-[var(--color-border)]" />;
        return (
          <button key={item.id}
            className="w-full text-left px-3 py-1.5 hover:bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] flex items-center justify-between transition-colors"
            onClick={() => { if (!item.children) handleClick(item.id as AIOperationId); }}
            onMouseEnter={item.children ? (e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); setSubPos({ x: r.right, y: r.top }); setToneSubmenu(true); } : undefined}
            onMouseLeave={() => setToneSubmenu(false)}>
            <span>{item.label}</span>
            {item.children && <span className="text-[var(--color-text-secondary)] text-xs">▸</span>}
          </button>
        );
      })}
      {toneSubmenu && (
        <div className="fixed z-[110] min-w-[130px] py-1.5 glass-strong border border-[var(--color-border)] rounded-xl shadow-xl text-[13px]"
          style={{ left: subPos.x, top: subPos.y }}
          onMouseEnter={() => setToneSubmenu(true)} onMouseLeave={() => setToneSubmenu(false)}>
          {MENU_ITEMS.find((i) => i.label === "改变语气")?.children?.map((c) => (
            <button key={c.id} className="w-full text-left px-3 py-1.5 hover:bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] transition-colors"
              onClick={() => handleClick(c.id)}>{c.label}</button>
          ))}
        </div>
      )}
      {isRunning && <div className="px-3 py-1.5 text-[11px] text-[var(--color-text-secondary)] border-t border-[var(--color-border)] mt-1">AI 处理中...</div>}
    </div>
  );
}
