<script setup lang="ts">
import { computed } from 'vue'
import { MessageRenderer } from '@/components/renderer'

const props = defineProps<{
  content: string
  reasoningContent?: string
}>()

const hasContent = computed(() => props.content.length > 0 || (props.reasoningContent?.length ?? 0) > 0)
</script>

<template>
  <div class="streaming-message">
    <div class="message-avatar">
      <el-avatar :size="36" style="background-color: #67c23a">AI</el-avatar>
    </div>

    <div class="message-body">
      <div class="message-header">
        <span class="message-role">助手</span>
      </div>

      <div class="message-content">
        <MessageRenderer
          :content="content"
          :reasoning-content="reasoningContent"
          :is-streaming="true"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.streaming-message {
  display: flex;
  gap: $spacing-md;
  padding: $spacing-md $spacing-lg;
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

.message-content {
  padding: $spacing-md;
  background-color: $bg-color-white;
  border: 1px solid $border-color-lighter;
  border-radius: $border-radius-base;
}
</style>
