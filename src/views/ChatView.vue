<script setup lang="ts">
import { ref, watch } from "vue"
import { ElMessage } from "element-plus"
import { useChatStore } from "@/stores/chat"
import { useChat } from "@/composables/useChat"
import { useDocuments } from "@/composables/useDocuments"
import { MessageList, ChatInput } from "@/components/chat"
import { Document, Delete } from "@element-plus/icons-vue"

const props = defineProps<{
  sessionId?: string
}>()

const chatStore = useChatStore()
const listEl = ref<HTMLElement | null>(null)

const {
  send,
  stop,
  retry,
  onScroll,
  isLoading,
  streamingContent,
  streamingReasoning,
} = useChat(listEl)

// === Document Management ===
const docs = useDocuments()
const { loadDocs, addDoc, removeDoc, toggleDoc, selectedDocs, documents } = docs

watch(
  () => props.sessionId,
  (id) => {
    if (id) {
      chatStore.loadMessages(id)
      loadDocs(id)
    }
  },
  { immediate: true },
)

async function handleUpload(file: File) {
  const sid = props.sessionId
  if (!sid) return
  const err = await addDoc(sid, file)
  if (err) ElMessage.warning(err)
}

async function handleSend(msg: string) {
  try {
    const ctx = docs.getSelectedContent()
    await send(msg, ctx || undefined)
  } catch(e) {
    ElMessage.error("发送失败：" + (e instanceof Error ? e.message : String(e)))
  }
}
</script>

<template>
  <div class="chat-view">
    <MessageList
      ref="listEl"
      :messages="chatStore.messages"
      :is-streaming="isLoading"
      :streaming-content="streamingContent"
      :streaming-reasoning="streamingReasoning"
      @scroll="onScroll"
      @retry="retry"
    />

    <!-- Selected docs bar -->
    <div v-if="selectedDocs.length > 0" class="docs-bar">
      <div class="docs-bar-inner">
        <el-tag
          v-for="doc in selectedDocs"
          :key="doc.id"
          closable
          type="info"
          effect="plain"
          @close="removeDoc(props.sessionId!, doc.id)"
        >
          <el-icon style="margin-right:4px"><Document /></el-icon>
          {{ doc.name }}
        </el-tag>
        <span class="docs-hint">
          已选择 {{ selectedDocs.length }} 个文档作为上下文
        </span>
      </div>
    </div>

    <ChatInput
      :disabled="isLoading"
      @send="handleSend"
      @stop="stop"
      @upload="handleUpload"
    />
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.chat-view {
  @include flex-column;
  height: 100%;
  background-color: $bg-color-page;
}

.docs-bar {
  padding: $spacing-xs $spacing-lg;
  background: $bg-color-page;
  border-top: 1px solid $border-color-base;
}

.docs-bar-inner {
  max-width: $chat-max-width;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex-wrap: wrap;
}

.docs-hint {
  font-size: 12px;
  color: $text-color-placeholder;
  margin-left: auto;
}
</style>
