<script setup lang="ts">
import { ref } from "vue";

defineProps<{
  sending: boolean;
}>();

const emit = defineEmits<{
  send: [content: string];
  stop: [];
}>();

const content = ref("");

function submit() {
  const text = content.value.trim();

  if (!text) {
    return;
  }

  emit("send", text);
  content.value = "";
}
</script>

<template>
  <div class="chat-input">
    <textarea
      v-model="content"
      placeholder="请输入你的问题..."
      :disabled="sending"
      @keydown.enter.exact.prevent="submit"
    />

    <button
      v-if="sending"
      @click="emit('stop')"
    >
      停止生成
    </button>

    <button
      v-else
      :disabled="!content.trim()"
      @click="submit"
    >
      发送
    </button>
  </div>
</template>

<style scoped>
.chat-input {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #eee;
}

textarea {
  flex: 1;
  min-height: 60px;
  resize: vertical;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

button {
  padding: 0 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
</style>