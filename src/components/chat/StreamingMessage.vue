<script setup lang="ts">
import { computed } from "vue"
import { MessageRenderer } from "@/components/renderer"

const props = defineProps<{
  content: string
  reasoningContent?: string
}>()

const hasReasoning = computed(() => props.reasoningContent && props.reasoningContent.length > 0)
</script>

<template>
  <div class="streaming-message">
    <div class="message-avatar">
      <div class="avatar-inner">AI</div>
    </div>

    <div class="message-body">
      <div class="message-header">
        <span class="message-role">助手</span>
        <span class="streaming-dot"></span>
      </div>

      <div class="message-bubble">
        <div v-if="hasReasoning" class="reasoning-section">
          <details open>
            <summary class="reasoning-header">
              <span class="reasoning-icon">✨</span>
              <span>思考过程</span>
            </summary>
            <div class="reasoning-content">{{ reasoningContent }}</div>
          </details>
        </div>

        <div class="message-content">
          <MessageRenderer
            v-if="content.length > 0"
            :content="content"
          />
          <div v-else class="typing-indicator">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.streaming-message {
  display: flex;
  gap: $spacing-md;
  padding: $spacing-md $spacing-lg;
  max-width: $chat-max-width;
  margin: 0 auto;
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
  background: linear-gradient(135deg, $color-primary, #a78bfa);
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

.streaming-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: $color-primary;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}

.message-bubble {
  border-radius: $border-radius-base;
  overflow: hidden;
  background-color: $bg-color-white;
  border: 1px solid $border-color-base;
}

.message-content {
  padding: $spacing-md;
  font-size: 14px;
  line-height: 1.7;
  color: $text-color-primary;
}

.reasoning-section {
  border-bottom: 1px solid $border-color-light;
  background: $bg-color-page;
}

.reasoning-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: $spacing-sm $spacing-md;
  font-size: 13px;
  font-weight: 600;
  color: $text-color-secondary;
  cursor: pointer;
  user-select: none;

  &:hover {
    color: $text-color-regular;
  }
}

.reasoning-icon {
  font-size: 14px;
}

.reasoning-content {
  padding: 0 $spacing-md $spacing-sm;
  font-size: 13px;
  color: $text-color-secondary;
  line-height: 1.6;
  white-space: pre-wrap;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 4px 0;
}

.typing-indicator .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: $text-color-placeholder;
  animation: typing 1.4s ease-in-out infinite;
}

.typing-indicator .dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator .dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.3; }
  30% { transform: translateY(-4px); opacity: 0.8; }
}
</style>
