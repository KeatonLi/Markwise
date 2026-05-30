import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { GeneralSettings } from "./GeneralSettings";
import { EditorSettings } from "./EditorSettings";
import { AppearanceSettings } from "./AppearanceSettings";
import { AISettings } from "./AISettings";

const tabs = [
  { id: "general", label: "通用" },
  { id: "editor", label: "编辑器" },
  { id: "appearance", label: "外观" },
  { id: "ai", label: "AI" },
] as const;

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState("general");

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] max-h-[80vh] bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg shadow-xl z-50 flex flex-col">
          <Dialog.Title className="text-sm font-semibold px-4 py-3 border-b border-[var(--color-border)]">
            设置
          </Dialog.Title>

          <div className="flex flex-1 min-h-0">
            <div className="flex flex-col w-36 border-r border-[var(--color-border)] p-2 gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-left px-3 py-1.5 text-sm rounded ${
                    activeTab === tab.id
                      ? "bg-[var(--color-accent)] text-white"
                      : "text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {activeTab === "general" && <GeneralSettings />}
              {activeTab === "editor" && <EditorSettings />}
              {activeTab === "appearance" && <AppearanceSettings />}
              {activeTab === "ai" && <AISettings />}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
