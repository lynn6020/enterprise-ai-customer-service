<script setup lang="ts">
import type { ChatMessage } from "../types/chat";

defineProps<{
  message: ChatMessage;
  streaming?: boolean;
}>();
</script>

<template>
  <div
    class="message-row"
    :class="message.role"
  >
    <div class="message-card">
      <div class="message-role">
        {{ message.role === "user" ? "我" : "AI 客服" }}
      </div>

      <div class="message-content">
        {{ message.content }}
        <span
          v-if="streaming && message.role === 'assistant'"
          class="cursor"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.message-row {
  display: flex;
  margin-bottom: 20px;
}

.message-row.user {
  justify-content: flex-end;
}

.message-row.assistant {
  justify-content: flex-start;
}

.message-card {
  max-width: 75%;
  padding: 14px 18px;
  border-radius: 12px;
  background: #f1f3f5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.user .message-card {
  background: #dceafe;
}

.message-role {
  font-size: 12px;
  color: #777;
  margin-bottom: 8px;
}

.message-content {
  line-height: 1.7;
}

.cursor {
  display: inline-block;
  width: 7px;
  height: 16px;
  background: #555;
  margin-left: 3px;
  vertical-align: middle;
  animation: blink 1s infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>