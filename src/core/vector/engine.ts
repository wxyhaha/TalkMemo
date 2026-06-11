// ============================================================
// 向量检索引擎（预留）
// ============================================================

import type { VectorDocument, VectorSearchResult, VectorEngineConfig } from './types'

/**
 * 向量检索引擎 - 基于内存的简单实现
 *
 * TODO: 后续可替换为 WebAssembly 版本的 FAISS / HNSWLib
 */
export class VectorEngine {
  private documents: VectorDocument[] = []
  private config: VectorEngineConfig

  constructor(config?: Partial<VectorEngineConfig>) {
    this.config = {
      dimensions: config?.dimensions ?? 1536,
      metric: config?.metric ?? 'cosine',
    }
  }

  async add(document: VectorDocument): Promise<void> {
    this.documents.push(document)
  }

  async search(queryEmbedding: number[], topK: number = 5): Promise<VectorSearchResult[]> {
    const scored = this.documents.map((doc) => ({
      document: doc,
      score: this.cosineSimilarity(queryEmbedding, doc.embedding),
    }))

    scored.sort((a, b) => b.score - a.score)
    return scored.slice(0, topK)
  }

  async remove(id: string): Promise<void> {
    this.documents = this.documents.filter((d) => d.id !== id)
  }

  size(): number {
    return this.documents.length
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0
    let dot = 0
    let normA = 0
    let normB = 0
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB)
    return denom === 0 ? 0 : dot / denom
  }
}
