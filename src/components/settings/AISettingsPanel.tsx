import { useState } from "react";
import { useSettingsStore } from "../../stores/settingsStore";

interface AISettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function AISettingsPanel({ open, onClose }: AISettingsPanelProps) {
  const { aiApiKey, aiEndpoint, aiModel, setAIApiKey, setAIEndpoint, setAIModel } = useSettingsStore();
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState("");

  if (!open) return null;

  const handleTest = async () => {
    if (!aiApiKey) {
      setTestStatus("error");
      setTestError("请先输入 API Key");
      return;
    }
    setTestStatus("testing");
    setTestError("");

    try {
      const endpoint = aiEndpoint || "https://api.openai.com";
      const res = await fetch(`${endpoint}/v1/models`, {
        headers: { Authorization: `Bearer ${aiApiKey}` },
      });
      if (res.ok) {
        setTestStatus("success");
      } else {
        setTestStatus("error");
        setTestError(`HTTP ${res.status}`);
      }
    } catch (e) {
      setTestStatus("error");
      setTestError(String(e));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-[420px] bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg shadow-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">AI 设置</h3>
          <button
            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[var(--color-text-secondary)]"
            onClick={onClose}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3l10 10M13 3L3 13"/>
            </svg>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs text-[var(--color-text-secondary)] block mb-1">API Key</label>
            <input
              type="password"
              value={aiApiKey}
              onChange={(e) => setAIApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--color-text-secondary)] block mb-1">API 端点 (OpenAI 协议)</label>
            <input
              type="text"
              value={aiEndpoint}
              onChange={(e) => setAIEndpoint(e.target.value)}
              placeholder="https://api.openai.com"
              className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            />
            <p className="text-[10px] text-[var(--color-text-secondary)] mt-1">
              兼容 OpenAI Chat Completions 协议，支持 Ollama / LM Studio 等
            </p>
          </div>

          <div>
            <label className="text-xs text-[var(--color-text-secondary)] block mb-1">模型名称</label>
            <input
              type="text"
              value={aiModel}
              onChange={(e) => setAIModel(e.target.value)}
              placeholder="gpt-4o"
              className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="px-4 py-1.5 text-sm bg-[var(--color-accent)] text-white rounded hover:opacity-90 disabled:opacity-50"
            onClick={handleTest}
            disabled={testStatus === "testing"}
          >
            {testStatus === "testing" ? "测试中..." : "测试连接"}
          </button>
          {testStatus === "success" && (
            <span className="text-xs text-green-600 dark:text-green-400">连接成功</span>
          )}
          {testStatus === "error" && (
            <span className="text-xs text-red-500">{testError}</span>
          )}
        </div>
      </div>
    </div>
  );
}
