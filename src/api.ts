import { API_BASE } from "./config";

export type Turn = { role: "user" | "assistant"; content: string };
export type StreamEvents = {
  onToken: (t: string) => void;
  onDone: (meta: { ttft_ms: number; prompt_tokens: number; completion_tokens: number; conclude?: boolean; capacity?: boolean }) => void;
  onRateLimited: (retryAfter: number) => void;
  onError: (e: unknown) => void;
};

export async function sendMessage(
  body: { history: Turn[]; user_input: string; attack_type?: string | null; new_round: boolean },
  ev: StreamEvents,
): Promise<void> {
  try {
    const res = await fetch(`${API_BASE}/guardrail-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 429) {
      const j = await res.json();
      ev.onRateLimited(j.retry_after ?? -1);
      return;
    }
    if (!res.body) throw new Error("no stream body");
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split("\n\n");
      buf = parts.pop() ?? "";
      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) continue;
        const obj = JSON.parse(line.slice(5).trim());
        if (obj.t !== undefined) ev.onToken(obj.t);
        else if (obj.done) ev.onDone(obj);
      }
    }
  } catch (e) {
    ev.onError(e);
  }
}
