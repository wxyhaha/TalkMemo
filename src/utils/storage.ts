// ============================================================
// 存储工具 - 适配器模式，支持 Tauri API 和 Web localStorage 回退
// ============================================================

import type { IStorageAdapter, StorageKey } from '@/types'

/** Web localStorage 适配器（开发/移动端回退） */
class WebStorageAdapter implements IStorageAdapter {
  private prefix = 'talkmemo:'

  async get<T>(key: StorageKey, defaultValue?: T): Promise<T | null> {
    try {
      const raw = localStorage.getItem(this.prefix + key)
      if (raw === null) return defaultValue ?? null
      return JSON.parse(raw) as T
    } catch {
      return defaultValue ?? null
    }
  }

  async set<T>(key: StorageKey, value: T): Promise<void> {
    localStorage.setItem(this.prefix + key, JSON.stringify(value))
  }

  async remove(key: StorageKey): Promise<void> {
    localStorage.removeItem(this.prefix + key)
  }

  async clear(): Promise<void> {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(this.prefix))
    keys.forEach((k) => localStorage.removeItem(k))
  }

  async keys(): Promise<StorageKey[]> {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(this.prefix))
      .map((k) => k.slice(this.prefix.length) as StorageKey)
  }
}

/** Tauri Store 适配器（桌面端） */
class TauriStorageAdapter implements IStorageAdapter {
  private store: Awaited<ReturnType<typeof this.createStore>> | null = null
  private prefix = 'talkmemo:'

  private async createStore() {
    const { Store } = await import('@tauri-apps/plugin-store')
    return await Store.load('talkmemo.json')
  }

  private async ensureStore() {
    if (!this.store) {
      this.store = await this.createStore()
    }
    return this.store
  }

  async get<T>(key: StorageKey, defaultValue?: T): Promise<T | null> {
    try {
      const store = await this.ensureStore()
      const value = await store.get<T>(this.prefix + key)
      return value ?? (defaultValue ?? null)
    } catch {
      return defaultValue ?? null
    }
  }

  async set<T>(key: StorageKey, value: T): Promise<void> {
    const store = await this.ensureStore()
    await store.set(this.prefix + key, value)
  }

  async remove(key: StorageKey): Promise<void> {
    const store = await this.ensureStore()
    await store.delete(this.prefix + key)
  }

  async clear(): Promise<void> {
    const store = await this.ensureStore()
    const keys = await store.keys()
    for (const k of keys) {
      if (k.startsWith(this.prefix)) {
        await store.delete(k)
      }
    }
  }

  async keys(): Promise<StorageKey[]> {
    const store = await this.ensureStore()
    const allKeys = await store.keys()
    return allKeys
      .filter((k) => k.startsWith(this.prefix))
      .map((k) => k.slice(this.prefix.length) as StorageKey)
  }
}

/** 检测当前环境是否在 Tauri 中运行 */
function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI__' in window
}

/** 获取当前环境的存储适配器 */
export function createStorageAdapter(): IStorageAdapter {
  if (isTauri()) {
    return new TauriStorageAdapter()
  }
  return new WebStorageAdapter()
}

/** 全局存储实例 */
export const storage = createStorageAdapter()
