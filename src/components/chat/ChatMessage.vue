<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@/types'
import { formatTime } from '@/utils/format'
import { MessageRenderer } from '@/components/renderer'

const props = defineProps<{
  message: Message
  isLast?: boolean
}>()

defineEmits<{
  retry: []
}>()

const isUser = computed(() => props.message.role === 'user')
const isError = computed(() => props.message.status === 'error')
</script>

<template>
  <div class="chat-message" :class="{ user: isUser, error: isError }">
    <div class="message-avatar">
      <el-avatar :size="36" :style="{ backgroundColor: isUser ? '#409eff' : '#67c23a' }">
        {{ isUser ? '我' : 'AI' }}
      </el-avatar>
    </div>

    <div class="message-body">
      <div class="message-header">
        <span class="message-role">{{ isUser ? '你' : '助手' }}</span>
        <span class="message-time">{{ formatTime(message.timestamp) }}</span>
      </div>

      <!-- 用户消息直接显示文本 -->
      <div v-if="isUser" class="message-content user-content">
        {{ message.content }}
      </div>

      <!-- 助手消息使用渲染器 -->
      <div v-else class="message-content assistant-content">
        <MessageRenderer
          :content="message.content"
          :reasoning-content="message.reasoningContent"
        />
      </div>

      <!-- 错误状态 -->
      <div v-if="isError" class="message-error">
        <span>{{ message.error || '请求失败' }}</span>
        <el-button v-if="isLast" type="danger" size="small" @click="$emit('retry')">重试</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.chat-message {
  display: flex;
  gap: $spacing-md;
  padding: $spacing-md $spacing-lg;

  &.user {
    flex-direction: row-reverse;

    .message-body {
      align-items: flex-end;
    }

    .message-header {
      flex-direction: row-reverse;
    }
  }
}

.message-avatar {
  flex-shrink: 0;
}

.message-body {
  @include flex-column;
  gap: 4px;
  max-width: 75%;
  min-width: 0;
}

.message-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.message-role {
  font-size: 13px;
  font-weight: 500;
  color: $text-color-secondary;
}

.message-time {
  font-size: 12px;
  color: $text-color-placeholder;
}

.message-content {
  padding: $spacing-md;
  border-radius: $border-radius-base;
}

.user-content {
  background-color: $color-primary;
  color: white;
  white-space: pre-wrap;
  word-break: break-word;
}

.assistant-content {
  background-color: $bg-color-white;
  border: 1px solid $border-color-lighter;
}

.message-error {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: 13px;
  color: $color-danger;
}
</style>
