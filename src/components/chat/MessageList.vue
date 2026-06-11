<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@/types'
import ChatMessage from './ChatMessage.vue'
import StreamingMessage from './StreamingMessage.vue'

const props = defineProps<{
  /** 消息列表 */
  messages: Message[]
  /** 是否正在流式响应 */
  isStreaming: boolean
  /** 流式内容 */
  streamingContent: string
  /** 流式推理内容 */
  streamingReasoning?: string
}>()

const emit = defineEmits<{
  retry: []
  scroll: [event: Event]
}>()

const lastMessage = computed(() => {
  const msgs = props.messages
  return msgs.length > 0 ? msgs[msgs.length - 1] : null
})
</script>

<template>
  <div class="message-list" @scroll="$emit('scroll', $event)">
    <!-- 空状态 -->
    <div v-if="messages.length === 0 && !isStreaming" class="empty-state">
      <el-icon :size="48" color="#dcdfe6"><ChatDotRound /></el-icon>
      <p>开始对话吧</p>
    </div>

    <!-- 消息列表 -->
    <div class="messages-container">
      <ChatMessage
        v-for="msg in messages"
        :key="msg.id"
        :message="msg"
        :is-last="msg.id === lastMessage?.id && msg.status === 'error'"
        @retry="emit('retry')"
      />

      <!-- 流式消息 -->
      <StreamingMessage
        v-if="isStreaming"
        :content="streamingContent"
        :reasoning-content="streamingReasoning"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.message-list {
  flex: 1;
  overflow-y: auto;
  @include scrollbar-thin;
}

.messages-container {
  max-width: 800px;
  margin: 0 auto;
  padding: $spacing-md 0;
}

.empty-state {
  @include flex-column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: $text-color-placeholder;
  gap: $spacing-md;
}
</style>
