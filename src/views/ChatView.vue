<script setup lang="ts">
import { ref, watch } from "vue"
import { useChatStore } from "@/stores/chat"
import { useChat } from "@/composables/useChat"
import { MessageList, ChatInput } from "@/components/chat"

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

watch(
  () => props.sessionId,
  (id) => {
    if (id) {
      chatStore.loadMessages(id)
    }
  },
  { immediate: true },
)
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
    <ChatInput
      :disabled="isLoading"
      @send="send"
      @stop="stop"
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
</style>
