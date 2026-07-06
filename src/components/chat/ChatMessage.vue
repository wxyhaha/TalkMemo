<script setup lang="ts">
import { computed } from "vue"
import type { Message } from "@/types"
import { formatTime } from "@/utils/format"
import { MessageRenderer } from "@/components/renderer"

const props = defineProps<{
  message: Message
  isLast?: boolean
}>()

defineEmits<{
  retry: []
}>()

const isUser = computed(() => props.message.role === "user")
const isError = computed(() => props.message.status === "error")
</script>

<template>
  <div class="chat-message" :class="{ user: isUser, error: isError }">
    <div class="message-avatar">
      <div class="avatar-inner" :class="{ user: isUser }">
        <span>{{ isUser ? "U" : "AI" }}</span>
      </div>
    </div>

    <div class="message-body">
      <div class="message-header">
        <span class="message-role">{{ isUser ? "你" : "助手" }}</span>
        <span class="message-time">{{ formatTime(message.timestamp) }}</span>
      </div>

      <div class="message-bubble" :class="{ user: isUser, error: isError }">
        <div v-if="isUser" class="message-content user-content">
          {{ message.content }}
        </div>
        <div v-else class="message-content assistant-content">
          <MessageRenderer
            :content="message.content"
            :reasoning-content="message.reasoningContent"
          />
        </div>
      </div>

      <div v-if="isError" class="message-error">
        <span>{{ message.error || "请求失败" }}</span>
        <el-button v-if="isLast" type="primary" size="small" round @click="$emit('retry')">
          重试
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.chat-message {
  display: flex;
  gap: $spacing-md;
  padding: $spacing-md $spacing-lg;
  max-width: $chat-max-width;
  margin: 0 auto;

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

.avatar-inner {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: white;

  &:not(.user) {
    background: linear-gradient(135deg, $color-primary, #a78bfa);
  }

  &.user {
    background: linear-gradient(135deg, #6366f1, #818cf8);
  }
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
  padding: 0 4px;
}

.message-role {
  font-size: 13px;
  font-weight: 600;
  color: $text-color-regular;
}

.message-time {
  font-size: 12px;
  color: $text-color-placeholder;
}

.message-bubble {
  border-radius: $border-radius-base;
  overflow: hidden;
  transition: box-shadow 0.2s ease;

  &:not(.user) {
    background-color: $bg-color-white;
    border: 1px solid $border-color-base;

    &:hover {
      box-shadow: $shadow-sm;
    }
  }

  &.user {
    background-color: $color-primary;
    color: white;
    border-bottom-right-radius: 4px;
  }

  &.error {
    border-color: $color-danger;
    background-color: #fef2f2;
  }
}

.message-content {
  padding: $spacing-md;
}

.user-content {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.6;
}

.assistant-content {
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
  color: $text-color-primary;

  :deep(p) {
    margin: 8px 0;
  }

  :deep(blockquote) {
    border-left-color: $color-primary;
  }
}

.message-error {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: 13px;
  color: $color-danger;
  padding: 0 4px;
}
</style>
