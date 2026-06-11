// ============================================================
// API 层类型定义（内部使用）
// ============================================================

/** OpenAI 兼容的消息格式 */
export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/** OpenAI 兼容的聊天请求体 */
export interface OpenAIChatBody {
  model: string
  messages: OpenAIMessage[]
  stream?: boolean
  temperature?: number
  max_tokens?: number
  top_p?: number
  stop?: string[]
}

/** OpenAI 兼容的非流式响应 */
export interface OpenAIChatResponse {
  id: string
  object: string
  created: number
  model: string
  choices: {
    index: number
    message: { role: string; content: string }
    finish_reason: string
  }[]
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

/** OpenAI 兼容的流式响应行 */
export interface OpenAIStreamChunk {
  id: string
  object: string
  created: number
  model: string
  choices: {
    index: number
    delta: { role?: string; content?: string; reasoning_content?: string }
    finish_reason: string | null
  }[]
}
