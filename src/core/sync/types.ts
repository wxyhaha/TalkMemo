// ============================================================
// 同步系统 - 类型定义（预留）
// ============================================================

export type { SyncConfig } from '@/types'

/** 同步状态 */
export type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline'

/** 同步事件 */
export interface SyncEvent {
  type: 'push' | 'pull' | 'conflict'
  timestamp: number
  detail?: string
}
