import { useEditor, EditorContent } from "@tiptap/react";
import { extensions } from "./extensions";
import { useEditorStore } from "../../stores/editorStore";
import { useSettingsStore } from "../../stores/settingsStore";
import TurndownService from "turndown";
import { marked } from "marked";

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
    },
  });

  return (
    <div className="h-full w-full">
      <EditorContent editor={editor} className="h-full" />
    </div>
  );
}
