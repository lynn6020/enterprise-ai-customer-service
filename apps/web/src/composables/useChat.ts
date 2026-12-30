import {
  ref,
  computed,
  reactive
} from "vue";

import {
  createConversation,
  listConversations,
  listMessages
} from "../api/chat";

import { streamChatMessage } from "../api/sse";

import type {
  Conversation,
  ChatMessage
} from "../types/chat";

export function useChat() {
  const conversations = ref<Conversation[]>([]);
  const messages = ref<ChatMessage[]>([]);

  const currentConversationId = ref<string | null>(null);

  const loading = ref(false);
  const sending = ref(false);
  const error = ref("");

  let abortController: AbortController | null = null;

  const currentConversation = computed(() => {
    return conversations.value.find(
      item => item.id === currentConversationId.value
    ) ?? null;
  });

  async function loadConversations() {
    loading.value = true;

    try {
      conversations.value = await listConversations();
    } finally {
      loading.value = false;
    }
  }

  async function newConversation() {
    const conversation = await createConversation("新对话");

    conversations.value.unshift(conversation);

    currentConversationId.value = conversation.id;

    messages.value = [];
  }

  async function selectConversation(id: string) {
    if (sending.value) {
      stopGeneration();
    }

    currentConversationId.value = id;
    messages.value = [];

    messages.value = await listMessages(id);
  }

  async function sendMessage(content: string) {
    const text = content.trim();

    if (!text || sending.value) {
      return;
    }

    if (!currentConversationId.value) {
      await newConversation();
    }

    const conversationId = currentConversationId.value!;

    error.value = "";

    // 先在 UI 中展示用户消息
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      tenant_id: "",
      conversation_id: conversationId,
      role: "user",
      content: text,
      metadata: null,
      created_at: new Date().toISOString()
    };

    messages.value.push(userMessage);

    // 创建 assistant 空消息，后续不断追加 token
   const assistantMessage = reactive<ChatMessage>({
  id: crypto.randomUUID(),
  tenant_id: "",
  conversation_id: conversationId,
  role: "assistant",
  content: "",
  metadata: null,
  created_at: new Date().toISOString()
});


    messages.value.push(assistantMessage);

    sending.value = true;

    abortController = new AbortController();

    try {
      await streamChatMessage(
        conversationId,
        text,
        abortController.signal,
        {
          onToken(chunk) {
            assistantMessage.content += chunk;
          },

          onError(message) {
            error.value = message;
          }
        }
      );
    } catch (err) {
      if (
        err instanceof DOMException &&
        err.name === "AbortError"
      ) {
        // 用户主动停止，不当作普通错误
      } else {
        error.value =
          err instanceof Error
            ? err.message
            : "发送消息失败";
      }
    } finally {
      sending.value = false;
      abortController = null;

      // 服务端已经保存消息，重新同步服务端历史
      if (currentConversationId.value === conversationId) {
        try {
          messages.value = await listMessages(conversationId);
        } catch {
          // 保留当前界面消息，不覆盖原错误信息
        }
      }
    }
  }

  function stopGeneration() {
    abortController?.abort();
  }

  return {
    conversations,
    messages,
    currentConversationId,
    currentConversation,
    loading,
    sending,
    error,
    loadConversations,
    newConversation,
    selectConversation,
    sendMessage,
    stopGeneration
  };
}