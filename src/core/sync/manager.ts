// ============================================================
// 同步管理器（预留）
// ============================================================

import type { SyncStatus } from './types'

/**
 * 同步管理器 - 负责本地数据与远端的同步
 *
 * TODO: 后续实现 WebDAV / iCloud / 自建服务等同步后端
 */
export class SyncManager {
  private status: SyncStatus = 'idle'

  async start(): Promise<void> {
    this.status = 'syncing'
    // TODO: 实现同步逻辑
  }

  async stop(): Promise<void> {
    this.status = 'idle'
  }

  getStatus(): SyncStatus {
    return this.status
  }
}
