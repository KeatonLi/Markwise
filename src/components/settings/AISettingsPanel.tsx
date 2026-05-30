import { useState } from "react";
import { useSettingsStore } from "../../stores/settingsStore";

interface Props { open: boolean; onClose: () => void; }

export function AISettingsPanel({ open, onClose }: Props) {
  const { aiApiKey, aiEndpoint, aiModel, setAIApiKey, setAIEndpoint, setAIModel } = useSettingsStore();
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState("");
  if (!open) return null;

  const handleTest = async () => {
    if (!aiApiKey) { setTestStatus("error"); setTestError("请先输入 API Key"); return; }
    setTestStatus("testing"); setTestError("");
    try {
      const res = await fetch(`${aiEndpoint || "https://api.openai.com"}/v1/models`, { headers: { Authorization: `Bearer ${aiApiKey}` } });
      setTestStatus(res.ok ? "success" : "error");
      if (!res.ok) setTestError(`HTTP ${res.status}`);
    } catch (e) { setTestStatus("error"); setTestError(String(e)); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-[400px] glass-strong border border-[var(--color-border)] rounded-2xl shadow-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">AI 设置</h3>
          <button className="btn-ghost" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1.5">API Key</label>
            <input type="password" value={aiApiKey} onChange={(e) => setAIApiKey(e.target.value)} placeholder="sk-..."
              className="w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 transition-all" />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1.5">API 端点 (OpenAI 协议)</label>
            <input type="text" value={aiEndpoint} onChange={(e) => setAIEndpoint(e.target.value)} placeholder="https://api.openai.com"
              className="w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 transition-all" />
            <p className="text-[10px] text-[var(--color-text-secondary)] mt-1">兼容 Ollama / LM Studio 等 OpenAI 兼容接口</p>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[var(--color-text-secondary)] block mb-1.5">模型名称</label>
            <input type="text" value={aiModel} onChange={(e) => setAIModel(e.target.value)} placeholder="gpt-4o"
              className="w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-lg bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/30 transition-all" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn-primary text-sm" onClick={handleTest} disabled={testStatus === "testing"}>
            {testStatus === "testing" ? "测试中..." : "测试连接"}
          </button>
          {testStatus === "success" && <span className="text-xs text-green-500 font-medium">连接成功</span>}
          {testStatus === "error" && <span className="text-xs text-red-500">{testError}</span>}
        </div>
      </div>
    </div>
  );
}
