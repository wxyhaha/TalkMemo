<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from "vue"
import { ChatLineSquare, Promotion, FolderOpened } from "@element-plus/icons-vue"

const props = defineProps<{
  disabled?: boolean
}>()

const fileInputRef = ref<HTMLInputElement | null>(null)
const emit = defineEmits<{
  send: [content: string]
  stop: []
  upload: [file: File]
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

function triggerUpload() {
  fileInputRef.value?.click()
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    emit("upload", file)
  }
  target.value = ""
}

function handleStop() {
  emit("stop")
}

function adjustHeight() {
  const el = (textareaRef.value as any)
  if (!el) return
  // el-input is a component, access the native textarea
  const nativeEl: HTMLTextAreaElement | null = el.textarea ?? el.$el?.querySelector("textarea")
  if (!nativeEl) return
  nativeEl.style.height = "auto"
  nativeEl.style.height = Math.min(nativeEl.scrollHeight, 150) + "px"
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
          <template v-else>
            <el-button
              type="default"
              class="action-upload"
              @click="triggerUpload"
              :disabled="disabled"
              round
            >
              <el-icon><FolderOpened /></el-icon>
            </el-button>
            <el-button
              type="primary"
              :disabled="!canSend"
              class="action-send"
              @click="handleSend"
              round
            >
              <el-icon><Promotion /></el-icon>
              <span>发送</span>
            </el-button>
          </template>
        </div>
      </div>
      <div class="input-hint">
        <span>Enter 发送</span>
        <span class="hint-sep">·</span>
        <span>Shift+Enter 换行</span>
      </div>
      <input ref="fileInputRef" type="file" accept=".txt,.md,.pdf" style="display:none" @change="handleFileChange" />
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

.action-upload {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-color-secondary;
  &:hover {
    color: $color-primary;
  }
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
