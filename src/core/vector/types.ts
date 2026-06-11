// ============================================================
// 向量检索引擎 - 类型定义（预留）
// ============================================================

/** 向量文档 */
export interface VectorDocument {
  id: string
  content: string
  embedding: number[]
  metadata?: Record<string, unknown>
}

/** 向量检索结果 */
export interface VectorSearchResult {
  document: VectorDocument
  score: number
}

/** 向量引擎配置 */
export interface VectorEngineConfig {
  /** 向量维度 */
  dimensions: number
  /** 相似度度量方式 */
  metric: 'cosine' | 'l2' | 'ip'
}
