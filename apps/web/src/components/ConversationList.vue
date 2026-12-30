<script setup lang="ts">
import type { Conversation } from "../types/chat";

defineProps<{
  conversations: Conversation[];
  currentId: string | null;
}>();

const emit = defineEmits<{
  select: [id: string];
  create: [];
}>();
</script>

<template>
  <aside class="sidebar">
    <button class="new-button" @click="emit('create')">
      + 新建会话
    </button>

    <div
      v-for="item in conversations"
      :key="item.id"
      class="conversation-item"
      :class="{ active: item.id === currentId }"
      @click="emit('select', item.id)"
    >
      {{ item.title }}
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 260px;
  padding: 16px;
  border-right: 1px solid #eee;
  overflow-y: auto;
}

.new-button {
  width: 100%;
  padding: 12px;
  margin-bottom: 16px;
}

.conversation-item {
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-item:hover,
.conversation-item.active {
  background: #eef2f7;
}
</style>