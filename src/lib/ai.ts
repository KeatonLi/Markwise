import { useSettingsStore } from "../stores/settingsStore";
import { useAIStore } from "../stores/aiStore";
import type { AIOperationId } from "../types";

const AI_PROMPTS: Record<AIOperationId, string> = {
  polish: "请对以下文本进行润色优化，使其更加流畅、准确、易读，保持原意不变，直接返回润色后的文本，不要加任何解释：\n\n",
  continue: "请从以下文本的结尾处接着往下写，保持相同的风格和语气，直接返回续写内容，不要加任何解释：\n\n",
  summarize: "请对以下文本进行摘要提炼，提取核心要点，精简表达，直接返回摘要内容，不要加任何解释：\n\n",
  fix_grammar: "请修复以下文本中的语法和拼写错误，保持原意不变，直接返回修正后的文本，不要加任何解释：\n\n",
  tone_formal: "请将以下文本改写为更正式的语气，使用规范的语言表达，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_casual: "请将以下文本改写为更口语化的语气，使用轻松自然的表达，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_concise: "请将以下文本改写为更简洁的表达，去除冗余内容，直接返回改写后的文本，不要加任何解释：\n\n",
  tone_detailed: "请将以下文本改写为更详细的版本，添加必要的细节和解释，直接返回改写后的文本，不要加任何解释：\n\n",
};

export async function executeAIOperation(
  selectedText: string,
  operation: AIOperationId,
  abortSignal?: AbortSignal,
): Promise<string> {
  const settings = useSettingsStore.getState();

  if (!settings.aiApiKey) {
    throw new Error("请先在设置中配置 API Key");
  }

  const prompt = AI_PROMPTS[operation] + selectedText;
  const isAnthropic = settings.aiProvider === "anthropic";

  let endpoint: string;
  let headers: Record<string, string>;
  let body: Record<string, unknown>;

  if (isAnthropic) {
    endpoint = `${settings.aiEndpoint || "https://api.anthropic.com"}/v1/messages`;
    headers = {
      "Content-Type": "application/json",
      "x-api-key": settings.aiApiKey,
      "anthropic-version": "2023-06-01",
    };
    body = {
      model: settings.aiModel || "claude-sonnet-4-6-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
      stream: true,
    };
  } else {
    endpoint = `${settings.aiEndpoint || "https://api.openai.com"}/v1/chat/completions`;
    headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.aiApiKey}`,
    };
    body = {
      model: settings.aiModel || "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      stream: true,
    };
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: abortSignal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`API 请求失败 (${response.status})`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");

  const decoder = new TextDecoder();
  let result = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n").filter((l) => l.trim());

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          let text = "";

          if (isAnthropic) {
            text = parsed.delta?.text || parsed.content_block?.text || "";
          } else {
            text = parsed.choices?.[0]?.delta?.content || "";
          }

          if (text) {
            result += text;
            useAIStore.getState().appendStreamContent(text);
          }
        } catch {
          // 跳过无法解析的块
        }
      }
    }
  }

  return result;
}
