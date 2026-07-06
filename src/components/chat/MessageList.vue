<script setup lang="ts">
import { computed } from "vue"
import type { Message } from "@/types"
import ChatMessage from "./ChatMessage.vue"
import StreamingMessage from "./StreamingMessage.vue"
import { ChatLineSquare } from "@element-plus/icons-vue"

const props = defineProps<{
  messages: Message[]
  isStreaming: boolean
  streamingContent: string
  streamingReasoning: string
}>()

defineEmits<{
  scroll: [event: Event]
  retry: []
}>()

const hasMessages = computed(() => props.messages.length > 0)
</script>

<template>
  <div class="message-list" @scroll="$emit('scroll', $event)">
    <div v-if="!hasMessages" class="empty-state">
      <div class="empty-icon">
        <ChatLineSquare />
      </div>
      <h3>欢迎使用 TalkMemo</h3>
      <p>输入消息开始对话</p>
    </div>

    <div v-else class="messages-container">
      <ChatMessage
        v-for="(msg, index) in messages"
        :key="msg.id"
        :message="msg"
        :is-last="index === messages.length - 1"
        @retry="$emit('retry')"
      />

      <StreamingMessage
        v-if="isStreaming"
        :content="streamingContent"
        :reasoning-content="streamingReasoning"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.message-list {
  flex: 1;
  overflow-y: auto;
  @include scrollbar-thin;
  padding: $spacing-md 0;
}

.empty-state {
  @include flex-center;
  @include flex-column;
  height: 100%;
  gap: $spacing-sm;
  color: $text-color-secondary;
}

.empty-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: $color-primary-bg;
  color: $color-primary;
  font-size: 24px;
  margin-bottom: $spacing-sm;
}

.empty-state h3 {
  font-size: 16px;
  font-weight: 600;
  color: $text-color-primary;
}

.empty-state p {
  font-size: 14px;
  color: $text-color-secondary;
}

.messages-container {
  @include flex-column;
}
</style>
