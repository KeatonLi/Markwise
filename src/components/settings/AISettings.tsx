import { useState } from "react";
import { useSettingsStore, AIProvider } from "../../stores/settingsStore";

export function AISettings() {
  const { aiProvider, aiApiKey, aiEndpoint, aiModel, setAIProvider, setAIApiKey, setAIEndpoint, setAIModel } =
    useSettingsStore();
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState("");

  const handleTestConnection = async () => {
    if (!aiApiKey) {
      setTestStatus("error");
      setTestError("请先输入 API Key");
      return;
    }
    setTestStatus("testing");
    setTestError("");

    try {
      const endpoint = aiEndpoint || (aiProvider === "anthropic" ? "https://api.anthropic.com" : "https://api.openai.com");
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
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">AI 设置</h3>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">模型提供商</label>
        <select
          value={aiProvider}
          onChange={(e) => setAIProvider(e.target.value as AIProvider)}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="custom">自定义兼容接口</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">API Key</label>
        <input
          type="password"
          value={aiApiKey}
          onChange={(e) => setAIApiKey(e.target.value)}
          placeholder="sk-..."
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">API 端点 URL（可选）</label>
        <input
          type="text"
          value={aiEndpoint}
          onChange={(e) => setAIEndpoint(e.target.value)}
          placeholder="默认使用官方地址"
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">模型名称</label>
        <input
          type="text"
          value={aiModel}
          onChange={(e) => setAIModel(e.target.value)}
          placeholder={aiProvider === "anthropic" ? "claude-sonnet-4-6" : "gpt-4o"}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          className="px-4 py-1.5 text-sm bg-[var(--color-accent)] text-white rounded hover:opacity-90 disabled:opacity-50"
          onClick={handleTestConnection}
          disabled={testStatus === "testing"}
        >
          {testStatus === "testing" ? "测试中..." : "测试连接"}
        </button>
        {testStatus === "success" && (
          <span className="text-xs text-green-600 dark:text-green-400">连接成功 ✓</span>
        )}
        {testStatus === "error" && (
          <span className="text-xs text-red-500">{testError}</span>
        )}
      </div>
    </div>
  );
}
