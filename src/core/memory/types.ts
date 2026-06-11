// ============================================================
// 长期记忆系统 - 类型定义（预留）
// ============================================================

/** 记忆条目 */
export interface MemoryEntry {
  id: string
  content: string
  /** 记忆来源（哪个会话 / 手动添加） */
  source: string
  /** 相关标签 */
  tags: string[]
  /** 向量嵌入（用于检索） */
  embedding?: number[]
  createdAt: number
  updatedAt: number
}

/** 记忆检索结果 */
export interface MemorySearchResult {
  entry: MemoryEntry
  /** 相似度得分 0-1 */
  score: number
}
