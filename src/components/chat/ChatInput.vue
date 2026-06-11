<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  send: [content: string]
  stop: []
}>()

const input = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const canSend = computed(() => input.value.trim().length > 0 && !props.disabled)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    if (canSend.value) {
      handleSend()
    }
  }
}

function handleSend() {
  if (!canSend.value) return
  emit('send', input.value.trim())
  input.value = ''
  nextTick(adjustHeight)
}

function handleStop() {
  emit('stop')
}

function adjustHeight() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 150) + 'px'
}

watch(input, () => nextTick(adjustHeight))

onMounted(() => {
  textareaRef.value?.focus()
})
</script>

<template>
  <div class="chat-input">
    <div class="input-container">
      <el-input
        ref="textareaRef"
        v-model="input"
        type="textarea"
        :rows="1"
        :autosize="{ minRows: 1, maxRows: 6 }"
        placeholder="输入消息... (Enter 发送，Shift+Enter 换行)"
        :disabled="disabled"
        resize="none"
        @keydown="handleKeydown"
      />
      <div class="input-actions">
        <el-button v-if="disabled" type="danger" @click="handleStop">
          停止
        </el-button>
        <el-button v-else type="primary" :disabled="!canSend" @click="handleSend">
          发送
        </el-button>
      </div>
    </div>
    <div class="input-hint">Enter 发送 · Shift+Enter 换行</div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.chat-input {
  padding: $spacing-md $spacing-lg;
  background-color: $bg-color-white;
  border-top: 1px solid $border-color-lighter;
}

.input-container {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  gap: $spacing-sm;
  align-items: flex-end;
  border: 1px solid $border-color-base;
  border-radius: $border-radius-base;
  padding: $spacing-sm;
  transition: border-color 0.2s;

  &:focus-within {
    border-color: $color-primary;
  }

  .el-input {
    flex: 1;

    :deep(.el-textarea__inner) {
      border: none;
      box-shadow: none;
      padding: $spacing-xs $spacing-sm;

      &:focus {
        box-shadow: none;
      }
    }
  }
}

.input-actions {
  flex-shrink: 0;
}

.input-hint {
  text-align: center;
  font-size: 12px;
  color: $text-color-placeholder;
  margin-top: $spacing-xs;
}
</style>
