// ============================================================
// 聊天相关类型定义
// ============================================================

/** 消息角色 */
export type MessageRole = 'user' | 'assistant' | 'system'

/** 消息状态 */
export type MessageStatus = 'sending' | 'sent' | 'error'

/** 聊天消息 */
export interface Message {
  id: string
  sessionId: string
  role: MessageRole
  content: string
  /** 推理过程内容（如 DeepSeek-R1 的思考链） */
  reasoningContent?: string
  timestamp: number
  status: MessageStatus
  /** 关联的 Provider 响应元数据 */
  providerMeta?: ProviderResponseMeta
  /** 错误信息（status === 'error' 时） */
  error?: string
}

/** Provider 响应元数据 */
export interface ProviderResponseMeta {
  providerId: string
  modelId: string
  /** token 用量 */
  usage?: TokenUsage
  /** 响应耗时 (ms) */
  latency?: number
}

/** Token 用量 */
export interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

/** 发送给 Provider 的消息参数 */
export interface MessageParam {
  role: MessageRole
  content: string
}

/** 流式响应块 */
export interface StreamChunk {
  /** 增量内容 */
  content: string
  /** 增量推理内容 */
  reasoningContent?: string
  /** 是否完成 */
  done: boolean
  /** 完成时的元数据 */
  meta?: ProviderResponseMeta
}

/** 聊天状态 */
export interface UploadedDoc {
  id: string
  sessionId: string
  name: string
  type: "txt" | "pdf" | "md"
  content: string
  /** size in bytes */
  size: number
  addedAt: number
}

export interface SendContext {
  /** selected doc IDs to include as context */
  docIds?: string[]
  /** custom system prompt */
  systemPrompt?: string
}

export type ChatStatus = 'idle' | 'streaming' | 'error'
