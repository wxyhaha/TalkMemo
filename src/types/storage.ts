// ============================================================
// 存储相关类型定义
// ============================================================

/** 存储键名命名空间 */
export type StorageKey =
  | 'providers'
  | 'sessions'
  | 'config'
  | 'chat-messages'
  | 'plugins'
  | 'memory'
  | 'documents'

/** 存储适配器接口 - 抽象存储层，支持不同平台 */
export interface IStorageAdapter {
  get<T>(key: StorageKey, defaultValue?: T): Promise<T | null>
  set<T>(key: StorageKey, value: T): Promise<void>
  remove(key: StorageKey): Promise<void>
  clear(): Promise<void>
  keys(): Promise<StorageKey[]>
}

/** 全局应用配置 */
export interface AppConfig {
  /** 主题 */
  theme: 'light' | 'dark' | 'system'
  /** 语言 */
  locale: 'zh-CN' | 'en-US'
  /** 默认 Provider ID */
  defaultProviderId?: string
  /** 默认模型 ID */
  defaultModelId?: string
  /** 默认系统提示词 */
  defaultSystemPrompt?: string
  /** 侧边栏是否折叠 */
  sidebarCollapsed: boolean
}

/** 同步配置（预留） */
export interface SyncConfig {
  enabled: boolean
  /** 同步间隔 (ms) */
  interval: number
  /** 远端地址 */
  remoteUrl?: string
}
