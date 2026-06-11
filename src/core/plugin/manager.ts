// ============================================================
// 插件管理器（预留）
// ============================================================

import type { IPlugin, PluginLifecycle } from '@/types'

/**
 * 插件管理器 - 负责插件的加载、注册和生命周期管理
 *
 * TODO: 后续实现
 */
export class PluginManager {
  private plugins = new Map<string, IPlugin>()

  /** 注册插件 */
  async register(plugin: IPlugin): Promise<void> {
    await plugin.install()
    this.plugins.set(plugin.meta.id, plugin)
  }

  /** 卸载插件 */
  async unregister(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId)
    if (plugin) {
      await plugin.uninstall()
      this.plugins.delete(pluginId)
    }
  }

  /** 触发生命周期事件 */
  async triggerLifecycle(phase: PluginLifecycle, data?: unknown): Promise<void> {
    for (const plugin of this.plugins.values()) {
      await plugin.onLifecycle?.(phase, data)
    }
  }

  /** 获取已注册的插件列表 */
  getPlugins(): IPlugin[] {
    return Array.from(this.plugins.values())
  }
}
