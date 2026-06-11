// ============================================================
// 插件系统相关类型定义（预留）
// ============================================================

/** 插件生命周期阶段 */
export type PluginLifecycle = 'beforeInit' | 'afterInit' | 'beforeChat' | 'afterChat' | 'destroy'

/** 插件元数据 */
export interface PluginMeta {
  id: string
  name: string
  version: string
  description?: string
  author?: string
  /** 插件依赖的其他插件 ID */
  dependencies?: string[]
}

/** 插件接口定义 */
export interface IPlugin {
  meta: PluginMeta
  /** 插件初始化 */
  install(): Promise<void> | void
  /** 卸载插件 */
  uninstall(): Promise<void> | void
  /** 监听生命周期事件 */
  onLifecycle?(phase: PluginLifecycle, data?: unknown): Promise<void> | void
}

/** 插件配置 */
export interface PluginConfig {
  /** 已启用的插件 ID 列表 */
  enabledPlugins: string[]
  /** 插件自定义配置 key-value */
  pluginSettings: Record<string, Record<string, unknown>>
}
