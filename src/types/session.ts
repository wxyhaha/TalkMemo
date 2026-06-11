// ============================================================
// 会话相关类型定义
// ============================================================

/** 会话信息 */
export interface Session {
  id: string
  title: string
  /** 关联的 Provider ID */
  providerId: string
  /** 关联的模型 ID */
  modelId: string
  /** 系统提示词 */
  systemPrompt?: string
  createdAt: number
  updatedAt: number
  /** 最后一条消息的摘要（用于侧边栏预览） */
  lastMessage?: string
  /** 消息总数 */
  messageCount: number
}

/** 创建会话参数 */
export interface CreateSessionParams {
  title?: string
  providerId: string
  modelId: string
  systemPrompt?: string
}

/** 更新会话参数 */
export interface UpdateSessionParams {
  title?: string
  providerId?: string
  modelId?: string
  systemPrompt?: string
}

/** 会话排序方式 */
export type SessionSortBy = 'updatedAt' | 'createdAt' | 'title'

/** 会话过滤条件 */
export interface SessionFilter {
  /** 按关键词搜索 */
  keyword?: string
  /** 按 Provider 过滤 */
  providerId?: string
  sortBy?: SessionSortBy
  /** 是否倒序 */
  descending?: boolean
}
