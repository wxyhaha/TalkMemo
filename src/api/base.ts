// ============================================================
// Provider 基类 - 基于 OpenAI 兼容 API 的通用实现
// ============================================================

import type {
  IProvider,
  ProviderConfig,
  ProviderType,
  ModelInfo,
  ChatOptions,
  ChatResponse,
  MessageParam,
  StreamChunk,
} from '@/types'
import type { OpenAIMessage, OpenAIChatBody, OpenAIChatResponse, OpenAIStreamChunk } from './types'

/** 默认超时时间 (ms) */
const DEFAULT_TIMEOUT = 60_000

/**
 * OpenAI 兼容的 Provider 基类
 *
 * DeepSeek、Xiaomimimo、OpenAI 等均兼容 OpenAI API 格式，
 * 继承此类只需覆盖默认配置即可快速接入新 Provider。
 */
export abstract class BaseOpenAIProvider implements IProvider {
  abstract readonly id: string
  abstract readonly type: ProviderType
  abstract readonly name: string

  protected config: ProviderConfig

  /** 子类可覆盖：默认模型列表 */
  protected abstract readonly defaultModels: ModelInfo[]

  /** 当前活跃的 AbortController（用于中断流式响应） */
  protected currentAbortController: AbortController | null = null

  constructor(config: ProviderConfig) {
    this.config = config
  }

  // ------------------------------------------------------------------
  // 公共接口
  // ------------------------------------------------------------------

  async chat(messages: MessageParam[], options?: ChatOptions): Promise<ChatResponse> {
    const body = this.buildBody(messages, { ...options, stream: false })
    const start = Date.now()

    const response = await this.fetch('/chat/completions', {
      method: 'POST',
      body: JSON.stringify(body),
    })

    const data: OpenAIChatResponse = await response.json()
    const choice = data.choices?.[0]

    return {
      content: choice?.message?.content ?? '',
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
      latency: Date.now() - start,
    }
  }

  async *streamChat(messages: MessageParam[], options?: ChatOptions): AsyncGenerator<StreamChunk> {
    const body = this.buildBody(messages, { ...options, stream: true })
    this.currentAbortController = new AbortController()

    let response: Response
    try {
      response = await this.fetch('/chat/completions', {
        method: 'POST',
        body: JSON.stringify(body),
      }, this.currentAbortController.signal)
    } catch (err) {
      this.currentAbortController = null
      throw err
    }

    if (!response.ok || !response.body) {
      this.currentAbortController = null
      throw new Error(`Stream request failed: ${response.status} ${response.statusText}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || trimmed === 'data: [DONE]') continue
          if (!trimmed.startsWith('data: ')) continue

          try {
            const chunk: OpenAIStreamChunk = JSON.parse(trimmed.slice(6))
            const delta = chunk.choices?.[0]?.delta
            const finishReason = chunk.choices?.[0]?.finish_reason

            if (delta?.content) {
              yield { content: delta.content, done: false }
            }

            // 支持 reasoning_content（DeepSeek-R1 等推理模型）
            if ((delta as Record<string, unknown>)?.reasoning_content) {
              yield {
                content: '',
                reasoningContent: (delta as Record<string, string>).reasoning_content,
                done: false,
              }
            }

            if (finishReason === 'stop') {
              yield { content: '', done: true }
            }
          } catch {
            // 跳过解析失败的行
          }
        }
      }
    } finally {
      this.currentAbortController = null
    }
  }

  /** 中断当前流式响应 */
  abort(): void {
    this.currentAbortController?.abort()
    this.currentAbortController = null
  }

  async listModels(): Promise<ModelInfo[]> {
    return this.defaultModels
  }

  async validateApiKey(): Promise<boolean> {
    try {
      const response = await this.fetch('/models', { method: 'GET' })
      return response.ok
    } catch {
      return false
    }
  }

  // ------------------------------------------------------------------
  // 受保护的工具方法
  // ------------------------------------------------------------------

  /** 发起 HTTP 请求 */
  protected async fetch(path: string, init?: RequestInit, externalSignal?: AbortSignal): Promise<Response> {
    const url = `${this.config.baseUrl}${path}`
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT)

    // 合并外部 signal
    if (externalSignal) {
      externalSignal.addEventListener('abort', () => controller.abort(), { once: true })
    }

    try {
      return await globalThis.fetch(url, {
        ...init,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
          ...init?.headers,
        },
      })
    } finally {
      clearTimeout(timeout)
    }
  }

  /** 构建请求体 */
  protected buildBody(
    messages: MessageParam[],
    options?: ChatOptions & { stream?: boolean },
  ): OpenAIChatBody {
    const oaiMessages: OpenAIMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    return {
      model: this.config.customModels?.[0]?.id ?? this.defaultModels[0]?.id ?? '',
      messages: oaiMessages,
      stream: options?.stream ?? false,
      temperature: options?.temperature,
      max_tokens: options?.maxTokens,
      top_p: options?.topP,
      stop: options?.stop,
    }
  }
}
