import { useState, useEffect } from "react";
import type { Editor } from "@tiptap/react";

interface TocItem {
  id: string;
  level: number;
  text: string;
  pos: number;
}

interface TableOfContentsProps {
  editor: Editor | null;
}

export function TableOfContents({ editor }: TableOfContentsProps) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!editor) return;
    const update = () => {
      const headings: TocItem[] = [];
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "heading") {
          headings.push({
            id: `h-${pos}`,
            level: node.attrs.level as number,
            text: node.textContent,
            pos,
          });
        }
        return true;
      });
      setItems(headings);
    };
    update();
    editor.on("update", update);
    return () => { editor.off("update", update); };
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const handler = () => {
      const pos = editor.state.selection.$head.pos;
      for (let i = items.length - 1; i >= 0; i--) {
        if (pos >= items[i].pos) { setActiveId(items[i].id); return; }
      }
      setActiveId(null);
    };
    editor.on("selectionUpdate", handler);
    return () => { editor.off("selectionUpdate", handler); };
  }, [editor, items]);

  if (items.length === 0) return null;

  if (collapsed) {
    return (
      <button
        className="fixed right-3 top-20 z-30 btn-ghost glass p-2 rounded-xl shadow-md"
        onClick={() => setCollapsed(false)}
        title="展开目录"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h10M4 18h16"/></svg>
      </button>
    );
  }

  return (
    <div className="fixed right-3 top-20 z-30 w-52 glass-strong rounded-xl shadow-lg border border-[var(--color-border)] p-3 max-h-[60vh] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">目录</span>
        <button className="btn-ghost" onClick={() => setCollapsed(true)} title="折叠目录">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div className="overflow-y-auto flex-1 space-y-0.5">
        {items.map((item) => (
          <button
            key={item.id}
            className={`w-full text-left text-[12px] py-0.5 rounded-md transition-colors truncate block ${
              activeId === item.id
                ? "text-[var(--color-accent)] font-medium"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            }`}
            style={{ paddingLeft: `${(item.level - 1) * 12 + 6}px` }}
            onClick={() => {
              editor?.chain().focus().setTextSelection(item.pos).run();
              const dom = editor?.view.domAtPos(item.pos);
              if (dom) {
                const el = dom.node as HTMLElement;
                el.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
          >
            {item.text || "(空标题)"}
          </button>
        ))}
      </div>
    </div>
  );
}
