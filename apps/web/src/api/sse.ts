const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export interface SSECallbacks {
  onMessageStart?: (data: Record<string, unknown>) => void;
  onToken?: (content: string) => void;
  onMessageEnd?: (data: Record<string, unknown>) => void;
  onError?: (message: string) => void;
}

export async function streamChatMessage(
  conversationId: string,
  content: string,
  signal: AbortSignal,
  callbacks: SSECallbacks
): Promise<void> {
  const token = localStorage.getItem("access_token") ?? "";

  const response = await fetch(
    `${API_BASE_URL}/chat/conversations/${conversationId}/messages/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ content }),
      signal
    }
  );

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}: ${await response.text()}`
    );
  }

  if (!response.body) {
    throw new Error("浏览器不支持 ReadableStream");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  function processEvent(rawEvent: string) {
    if (!rawEvent.trim()) return;

    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of rawEvent.split(/\r?\n/)) {
      if (line.startsWith(":")) continue;

      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).replace(/^ /, ""));
      }
    }

    if (dataLines.length === 0) return;

    const payload = JSON.parse(dataLines.join("\n"));

    switch (eventName) {
      case "message_start":
        callbacks.onMessageStart?.(payload);
        break;

      case "token":
        callbacks.onToken?.(payload.content ?? "");
        break;

      case "message_end":
        callbacks.onMessageEnd?.(payload);
        break;

      case "error":
        callbacks.onError?.(
          payload.message ?? "AI 回复失败"
        );
        break;
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";

      for (const event of events) {
        processEvent(event);
      }
    }

    // 处理 TextDecoder 内部尚未输出的字节
    buffer += decoder.decode();

    // 处理流结束时最后一个未带分隔符的事件
    if (buffer.trim()) {
      processEvent(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}