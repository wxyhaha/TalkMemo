// ============================================================
// useChat - 聊天逻辑组合式函数
// ============================================================

import { computed, ref, watch, nextTick, type Ref } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useSessionStore } from '@/stores/session'
import { useProviderStore } from '@/stores/provider'

/**
 * 封装聊天相关逻辑：发送、停止、重试、自动滚动
 */
export function useChat(listEl: Ref<HTMLElement | null>) {
  const chatStore = useChatStore()
  const sessionStore = useSessionStore()
  const providerStore = useProviderStore()

  /** 自动滚动开关 */
  const autoScroll = ref(true)

  /** 是否在滚动中（防抖） */
  let isScrolling = false

  // ---- 自动滚动 ----

  function scrollToBottom() {
    if (isScrolling || !autoScroll.value || !listEl.value) return

    isScrolling = true
    requestAnimationFrame(() => {
      if (listEl.value) {
        listEl.value.scrollTop = listEl.value.scrollHeight
      }
      isScrolling = false
    })
  }

  /** 监听流式内容变化，自动滚动 */
  watch(
    () => [chatStore.streamingContent, chatStore.streamingReasoning],
    () => nextTick(scrollToBottom),
    { deep: true },
  )

  /** 监听消息列表变化，自动滚动 */
  watch(
    () => chatStore.messages.length,
    () => nextTick(scrollToBottom),
  )

  /** 监听聊天状态变化 */
  watch(
    () => chatStore.chatStatus,
    (status) => {
      if (status === 'streaming') {
        autoScroll.value = true
      }
    },
  )

  /** 处理滚动事件：用户手动向上滚动时禁用自动滚动 */
  function onScroll() {
    if (!listEl.value) return

    const { scrollTop, scrollHeight, clientHeight } = listEl.value
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight

    // 距离底部 100px 内认为在底部
    autoScroll.value = distanceFromBottom < 100
  }

  // ---- 发送消息 ----

  async function send(content: string, docContext?: string): Promise<void> {
    const session = sessionStore.activeSession
    const provider = providerStore.activeProviderInstance

    if (!session || !provider) return
    if (!content.trim()) return
    if (chatStore.isLoading) return

    await chatStore.sendMessage(
      content,
      provider,
      provider.id,
      providerStore.activeModelId,
      session.id,
      docContext,
    )
  }

  // ---- 停止生成 ----

  function stop(): void {
    const provider = providerStore.activeProviderInstance
    provider?.abort()
    chatStore.stopGeneration()
  }

  // ---- 重试 ----

  async function retry(): Promise<void> {
    const session = sessionStore.activeSession
    const provider = providerStore.activeProviderInstance

    if (!session || !provider) return
    if (chatStore.isLoading) return

    await chatStore.retryMessage(
      provider,
      provider.id,
      providerStore.activeModelId,
      session.id,
    )
  }

  return {
    send,
    stop,
    retry,
    onScroll,
    isLoading: computed(() => chatStore.isLoading),
    streamingContent: computed(() => chatStore.streamingContent),
    streamingReasoning: computed(() => chatStore.streamingReasoning),
    error: computed(() => chatStore.error),
  }
}
