// ============================================================
// Provider 相关类型定义
// ============================================================

import type { MessageParam, StreamChunk, TokenUsage } from './chat'

/** Provider 类型标识 */
export type ProviderType = 'deepseek' | 'xiaomimimo' | 'openai' | 'custom'

/** 模型信息 */
export interface ModelInfo {
  id: string
  name: string
  /** 上下文窗口长度 */
  contextLength: number
  /** 是否支持流式 */
  streamSupport: boolean
  /** 是否支持视觉 */
  vision?: boolean
}

/** Provider 配置（用户持久化存储） */
export interface ProviderConfig {
  id: string
  type: ProviderType
  name: string
  apiKey: string
  baseUrl: string
  /** 是否启用 */
  enabled: boolean
  /** 自定义模型列表（覆盖默认） */
  customModels?: ModelInfo[]
}

/** Provider 聊天选项 */
export interface ChatOptions {
  /** 温度 */
  temperature?: number
  /** 最大 token 数 */
  maxTokens?: number
  /** top_p */
  topP?: number
  /** 停止词 */
  stop?: string[]
  /** 重试次数 */
  retries?: number
}

/** Provider 聊天响应 */
export interface ChatResponse {
  content: string
  usage?: TokenUsage
  latency?: number
}

/** Provider 接口定义 - 所有 Provider 必须实现此接口 */
export interface IProvider {
  /** Provider 唯一标识 */
  readonly id: string
  /** Provider 类型 */
  readonly type: ProviderType
  /** Provider 显示名称 */
  readonly name: string

  /** 普通聊天（非流式） */
  chat(messages: MessageParam[], options?: ChatOptions): Promise<ChatResponse>
  /** 流式聊天 */
  streamChat(messages: MessageParam[], options?: ChatOptions): AsyncGenerator<StreamChunk>
  /** 中断当前流式响应 */
  abort(): void
  /** 获取支持的模型列表 */
  listModels(): Promise<ModelInfo[]>
  /** 验证 API Key 是否有效 */
  validateApiKey(): Promise<boolean>
}

/** Provider 注册信息 */
export interface ProviderRegistration {
  type: ProviderType
  name: string
  icon?: string
  description?: string
  /** 创建 Provider 实例的工厂方法 */
  factory: (config: ProviderConfig) => IProvider
}
