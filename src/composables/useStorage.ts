// ============================================================
// useStorage - 持久化存储组合式函数
// ============================================================

import { ref, watch, type Ref } from 'vue'
import { storage } from '@/utils/storage'
import type { StorageKey } from '@/types'

/**
 * 创建一个持久化的响应式 ref
 *
 * @example
 * ```ts
 * const theme = usePersistentRef('config', 'theme', 'light')
 * // theme.value 自动同步到存储
 * ```
 */
export function usePersistentRef<T>(
  key: StorageKey,
  subKey: string,
  defaultValue: T,
): Ref<T> {
  const data = ref<T>(defaultValue) as Ref<T>
  let initialized = false

  // 初始化：从存储加载
  storage.get<Record<string, T>>(key).then((stored) => {
    if (stored && subKey in stored) {
      data.value = stored[subKey]
    }
    initialized = true
  })

  // 监听变化并持久化
  watch(
    data,
    async (newValue) => {
      if (!initialized) return
      const stored = (await storage.get<Record<string, T>>(key)) ?? {}
      stored[subKey] = newValue
      await storage.set(key, stored)
    },
    { deep: true },
  )

  return data
}
