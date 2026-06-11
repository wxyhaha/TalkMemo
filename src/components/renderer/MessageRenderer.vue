<script setup lang="ts">
import { computed } from 'vue'
import MarkdownRenderer from './MarkdownRenderer.vue'

const props = defineProps<{
  content: string
  reasoningContent?: string
  isStreaming?: boolean
}>()

const hasContent = computed(() => props.content.length > 0 || (props.reasoningContent?.length ?? 0) > 0)
</script>

<template>
  <div class="message-renderer">
    <!-- 推理内容 -->
    <details v-if="reasoningContent" class="reasoning-block">
      <summary>查看思考过程</summary>
      <div class="reasoning-content">{{ reasoningContent }}</div>
    </details>

    <!-- 主要内容 -->
    <div v-if="hasContent" class="content-body">
      <MarkdownRenderer :content="content" />
      <span v-if="isStreaming" class="cursor">|</span>
    </div>

    <!-- 流式加载指示器 -->
    <div v-else-if="isStreaming" class="loading-dots">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.message-renderer {
  font-size: 14px;
  line-height: 1.7;
}

.reasoning-block {
  margin-bottom: $spacing-sm;
  border: 1px solid $border-color-lighter;
  border-radius: $border-radius-base;
  overflow: hidden;

  summary {
    padding: $spacing-sm $spacing-md;
    font-size: 13px;
    color: $text-color-secondary;
    cursor: pointer;
    background: $bg-color-page;

    &:hover {
      color: $color-primary;
    }
  }
}

.reasoning-content {
  padding: $spacing-md;
  font-size: 13px;
  color: $text-color-regular;
  white-space: pre-wrap;
  max-height: 300px;
  overflow-y: auto;
  @include scrollbar-thin;
}

.content-body {
  white-space: pre-wrap;
  word-break: break-word;
}

.cursor {
  animation: blink 1s step-end infinite;
  color: $color-primary;
}

@keyframes blink {
  50% { opacity: 0; }
}

.loading-dots {
  display: flex;
  gap: 4px;
  padding: $spacing-sm 0;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $color-primary;
    animation: bounce 1.4s infinite ease-in-out;

    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
}

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
</style>
