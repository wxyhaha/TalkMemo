// ============================================================
// 记忆管理器（预留）
// ============================================================

import type { MemoryEntry, MemorySearchResult } from './types'

/**
 * 记忆管理器 - 管理长期记忆的存储和检索
 *
 * TODO: 后续实现向量嵌入 + 检索
 */
export class MemoryManager {
  private entries: MemoryEntry[] = []

  async add(entry: Omit<MemoryEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<MemoryEntry> {
    const now = Date.now()
    const newEntry: MemoryEntry = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    this.entries.push(newEntry)
    return newEntry
  }

  async search(_query: string, _topK?: number): Promise<MemorySearchResult[]> {
    // TODO: 实现向量检索
    return []
  }

  async remove(id: string): Promise<void> {
    this.entries = this.entries.filter((e) => e.id !== id)
  }

  getAll(): MemoryEntry[] {
    return [...this.entries]
  }
}
