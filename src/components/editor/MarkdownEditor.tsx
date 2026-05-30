import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { extensions } from "./extensions";
import { AIContextMenu } from "./AIContextMenu";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";
import TurndownService from "turndown";
import { marked } from "marked";
import { addToast } from "../shared/Toast";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
});

function htmlToMarkdown(html: string): string {
  return turndown.turndown(html);
}

function markdownToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export function MarkdownEditor() {
  const content = useEditorStore((s) => s.content);
  const { setWordCount, setLineCount, setMarkdownContent, setDirty } = useEditorStore();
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
    content: content ? markdownToHtml(content) : "",
    onUpdate: ({ editor: ed }) => {
      const text = ed.state.doc.textContent;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const lines = text.split("\n").length;

      setWordCount(words);
      setLineCount(lines);
      setDirty(true);

      const html = ed.getHTML();
      const md = htmlToMarkdown(html);
      setMarkdownContent(md);
    },
    editorProps: {
      attributes: {
        style: `font-family: ${fontFamily}; font-size: ${fontSize}px; line-height: ${lineHeight};`,
      },
      handleDOMEvents: {
        contextmenu: (_view, event) => {
          event.preventDefault();
          const { from, to } = _view.state.selection;
          let selectedText = _view.state.doc.textBetween(from, to);

          if (!selectedText.trim()) {
            const $from = _view.state.doc.resolve(from);
            selectedText = $from.parent.textContent;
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
    },
  });

  const handleAIResult = (resultText: string) => {
    if (!editor) return;
    const { from, to, empty } = editor.state.selection;
    try {
      if (empty) {
        editor.commands.insertContent(resultText);
      } else {
        editor.commands.insertContentAt({ from, to }, resultText);
      }
    } catch (e) {
      addToast("AI 结果替换失败", "error");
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
