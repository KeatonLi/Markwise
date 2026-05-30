import { useEffect, useRef, useState } from "react";
import { useEditorStore } from "../stores/editorStore";
import { useFileStore } from "../stores/fileStore";
import { useSettingsStore } from "../stores/settingsStore";
import { writeFile } from "../lib/fs";

export function useAutoSave() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showIndicator, setShowIndicator] = useState(false);
  const indicatorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markdownContent = useEditorStore((s) => s.markdownContent);
  const isDirty = useEditorStore((s) => s.isDirty);
  const setDirty = useEditorStore((s) => s.setDirty);
  const currentFilePath = useFileStore((s) => s.currentFilePath);
  const autoSaveInterval = useSettingsStore((s) => s.autoSaveInterval);

  useEffect(() => {
    if (autoSaveInterval === 0 || !isDirty || !currentFilePath) {
      return;
    }

    const intervalMs = autoSaveInterval * 1000;

    timerRef.current = setTimeout(async () => {
      try {
        await writeFile(currentFilePath, markdownContent);
        setDirty(false);
        setShowIndicator(true);
        if (indicatorTimerRef.current) clearTimeout(indicatorTimerRef.current);
        indicatorTimerRef.current = setTimeout(() => setShowIndicator(false), 2000);
      } catch (e) {
        console.error("自动保存失败:", e);
      }
    }, intervalMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [markdownContent, isDirty, currentFilePath, autoSaveInterval]);

  return { showAutoSaveIndicator: showIndicator };
}
