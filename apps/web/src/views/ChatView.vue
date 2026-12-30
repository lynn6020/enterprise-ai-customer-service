<script setup lang="ts">
import {
  ref,
  nextTick,
  watch,
  onMounted
} from "vue";

import ConversationList from "../components/ConversationList.vue";
import ChatMessage from "../components/ChatMessage.vue";
import ChatInput from "../components/ChatInput.vue";

import { useChat } from "../composables/useChat";

const {
  conversations,
  messages,
  currentConversationId,
  loading,
  sending,
  error,
  loadConversations,
  newConversation,
  selectConversation,
  sendMessage,
  stopGeneration
} = useChat();

const messageContainer = ref<HTMLElement | null>(null);

async function scrollToBottom() {
  await nextTick();

  const element = messageContainer.value;

  if (element) {
    element.scrollTop = element.scrollHeight;
  }
}

watch(
  messages,
  scrollToBottom,
  { deep: true }
);

onMounted(async () => {
  await loadConversations();

  if (conversations.value.length > 0) {
    await selectConversation(conversations.value[0].id);
  }
});
</script>

<template>
  <div class="chat-layout">
    <ConversationList
      :conversations="conversations"
      :current-id="currentConversationId"
      @create="newConversation"
      @select="selectConversation"
    />

    <main class="chat-main">
      <header class="chat-header">
        企业智能客服
      </header>

      <section
        ref="messageContainer"
        class="message-list"
      >
        <div
          v-if="messages.length === 0"
          class="empty-state"
        >
          <h2>你好，有什么可以帮你？</h2>
          <p>你可以咨询订单、物流和退款问题。</p>
        </div>

        <ChatMessage
          v-for="(message, index) in messages"
          :key="message.id"
          :message="message"
          :streaming="
            sending &&
            message.role === 'assistant' &&
            index === messages.length - 1
          "
        />
      </section>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <ChatInput
        :sending="sending"
        @send="sendMessage"
        @stop="stopGeneration"
      />
    </main>
  </div>
</template>

<style scoped>
.chat-layout {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.chat-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.chat-header {
  padding: 18px 24px;
  border-bottom: 1px solid #eee;
  font-weight: 600;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
}

.error {
  color: #d33;
  padding: 8px 16px;
}
</style>