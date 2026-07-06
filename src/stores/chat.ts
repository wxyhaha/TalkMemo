// ============================================================
// 聊天消息状态管理
// ============================================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Message, ChatStatus, MessageParam } from '@/types'
import { storage } from '@/utils/storage'
import { generateId } from '@/utils/id'

export const useChatStore = defineStore('chat', () => {
  // ---- State ----

  /** 当前会话的消息列表 */
  const messages = ref<Message[]>([])

  /** 聊天状态 */
  const chatStatus = ref<ChatStatus>('idle')

  /** 当前流式响应的内容缓冲 */
  const streamingContent = ref('')

  /** 当前流式响应的推理内容缓冲 */
  const streamingReasoning = ref('')

  /** 错误信息 */
  const error = ref<string | null>(null)

  /** 当前流式请求的 ID（用于匹配中断） */
  let currentRequestId = 0

  // ---- Getters ----

  /** 当前会话的所有已发送消息 */
  const currentMessages = computed(() => messages.value)

  /** 是否正在等待响应 */
  const isLoading = computed(() => chatStatus.value === 'streaming')

  // ---- Actions ----

  /** 加载指定会话的消息 */
  async function loadMessages(sessionId: string): Promise<void> {
    const allMessages = await storage.get<Record<string, Message[]>>('chat-messages')
    messages.value = allMessages?.[sessionId] ?? []
  }

  /** 保存消息到存储 */
  async function saveMessages(sessionId: string): Promise<void> {
    const allMessages = (await storage.get<Record<string, Message[]>>('chat-messages')) ?? {}
    allMessages[sessionId] = messages.value
    await storage.set('chat-messages', allMessages)
  }

  /**
   * 发送消息
   * @param content 消息内容
   * @param providerInstance Provider 实例
   * @param providerId Provider ID
   * @param modelId 模型 ID
   * @param sessionId 会话 ID
   */
  async function sendMessage(
    content: string,
    providerInstance: { streamChat: (msgs: MessageParam[]) => AsyncIterable<{ content: string; reasoningContent?: string; done: boolean }> },
    providerId: string,
    modelId: string,
    sessionId: string,
    docContext?: string,
  ): Promise<void> {
    error.value = null

    // 创建用户消息
    const userMessage: Message = {
      id: generateId(),
      sessionId,
      role: 'user',
      content,
      timestamp: Date.now(),
      status: 'sent',
    }
    messages.value.push(userMessage)
    await saveMessages(sessionId)

    // 构建发送给 Provider 的消息列表
    // Build message params, optionally prepend doc context
    const messageParams: MessageParam[] = []
    if (docContext) {
      messageParams.push({
        role: 'system',
        content: '以下是用户提供的参考文档内容，请根据这些内容回答用户问题：\n\n' + docContext,
      })
    }
    messages.value
      .filter((m) => m.status === 'sent')
      .forEach((m) => {
        messageParams.push({
          role: m.role,
          content: m.content,
        })
      })

    // 流式请求
    const requestId = ++currentRequestId
    chatStatus.value = 'streaming'
    streamingContent.value = ''
    streamingReasoning.value = ''

    try {
      const stream = providerInstance.streamChat(messageParams)

      for await (const chunk of stream) {
        // 如果已经被中断，跳出循环
        if (requestId !== currentRequestId) break

        if (chunk.done) break

        if (chunk.content) {
          streamingContent.value += chunk.content
        }
        if (chunk.reasoningContent) {
          streamingReasoning.value += chunk.reasoningContent
        }
      }

      // 如果被中断，不创建消息
      if (requestId !== currentRequestId) return

      // 创建助手消息
      const assistantMessage: Message = {
        id: generateId(),
        sessionId,
        role: 'assistant',
        content: streamingContent.value,
        reasoningContent: streamingReasoning.value || undefined,
        timestamp: Date.now(),
        status: 'sent',
        providerMeta: {
          providerId,
          modelId,
        },
      }
      messages.value.push(assistantMessage)
      await saveMessages(sessionId)
    } catch (err) {
      // 如果被中断，不创建错误消息
      if (requestId !== currentRequestId) return

      error.value = err instanceof Error ? err.message : '请求失败'
      const errorMessage: Message = {
        id: generateId(),
        sessionId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        status: 'error',
        error: error.value ?? undefined,
      }
      messages.value.push(errorMessage)
      await saveMessages(sessionId)
    } finally {
      if (requestId === currentRequestId) {
        chatStatus.value = 'idle'
        streamingContent.value = ''
        streamingReasoning.value = ''
      }
    }
  }

  /** 停止生成 */
  function stopGeneration(): void {
    currentRequestId++
    chatStatus.value = 'idle'
    streamingContent.value = ''
    streamingReasoning.value = ''
  }

  /** 重试最后一条消息 */
  async function retryMessage(
    providerInstance: { streamChat: (msgs: MessageParam[]) => AsyncIterable<{ content: string; reasoningContent?: string; done: boolean }> },
    providerId: string,
    modelId: string,
    sessionId: string,
    docContext?: string,
  ): Promise<void> {
    // 找到最后一条错误消息并移除
    const lastErrorIndex = messages.value.findLastIndex((m) => m.status === 'error')
    if (lastErrorIndex !== -1) {
      messages.value.splice(lastErrorIndex, 1)
      await saveMessages(sessionId)
    }

    // 找到最后一条用户消息并重新发送
    const lastUserMessage = [...messages.value].reverse().find((m) => m.role === 'user')
    if (lastUserMessage) {
      await sendMessage(
        lastUserMessage.content,
        providerInstance,
        providerId,
        modelId,
        sessionId,
      )
    }
  }

  /** 清空当前会话消息 */
  function clearMessages(): void {
    messages.value = []
  }

  return {
    // State
    messages,
    chatStatus,
    streamingContent,
    streamingReasoning,
    error,
    // Getters
    currentMessages,
    isLoading,
    // Actions
    loadMessages,
    sendMessage,
    stopGeneration,
    retryMessage,
    clearMessages,
  }
})
