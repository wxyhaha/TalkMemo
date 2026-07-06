<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from "vue"
import { ChatLineSquare, Promotion } from "@element-plus/icons-vue"

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  send: [content: string]
  stop: []
}>()

const input = ref("")
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const canSend = computed(() => input.value.trim().length > 0 && !props.disabled)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault()
    if (canSend.value) {
      handleSend()
    }
  }
}

function handleSend() {
  if (!canSend.value) return
  emit("send", input.value.trim())
  input.value = ""
  nextTick(adjustHeight)
}

function handleStop() {
  emit("stop")
}

function adjustHeight() {
  const el = textareaRef.value
  if (!el) return
  el.style.height = "auto"
  el.style.height = Math.min(el.scrollHeight, 150) + "px"
}

onMounted(() => {
  textareaRef.value?.focus()
})
</script>

<template>
  <div class="chat-input">
    <div class="input-container">
      <div class="input-wrapper">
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
          <el-button
            v-if="disabled"
            type="danger"
            class="action-stop"
            @click="handleStop"
            round
          >
            ■ 停止
          </el-button>
          <el-button
            v-else
            type="primary"
            :disabled="!canSend"
            class="action-send"
            @click="handleSend"
            round
          >
            <el-icon><Promotion /></el-icon>
            <span>发送</span>
          </el-button>
        </div>
      </div>
      <div class="input-hint">
        <span>Enter 发送</span>
        <span class="hint-sep">·</span>
        <span>Shift+Enter 换行</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.chat-input {
  padding: $spacing-md $spacing-lg;
  background-color: $bg-color-white;
  border-top: 1px solid $border-color-base;
}

.input-container {
  max-width: $chat-max-width;
  margin: 0 auto;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: $spacing-sm;
  border: 1px solid $border-color-base;
  border-radius: $border-radius-base;
  padding: $spacing-xs $spacing-sm;
  background: $bg-color-page;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus-within {
    border-color: $color-primary;
    box-shadow: 0 0 0 3px $color-primary-bg;
  }

  .el-input {
    flex: 1;

    :deep(.el-textarea__inner) {
      border: none;
      box-shadow: none;
      padding: $spacing-sm;
      background: transparent;
      font-size: 14px;
      line-height: 1.6;

      &:focus {
        box-shadow: none;
      }
    }
  }
}

.input-actions {
  flex-shrink: 0;
  padding-bottom: 2px;
}

.action-send,
.action-stop {
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.input-hint {
  text-align: center;
  font-size: 12px;
  color: $text-color-placeholder;
  margin-top: $spacing-xs;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.hint-sep {
  color: $border-color-base;
}
</style>
