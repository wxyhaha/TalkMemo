// ============================================================
// 全局配置状态管理
// ============================================================

import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { AppConfig } from '@/types'
import { storage } from '@/utils/storage'

const defaultConfig: AppConfig = {
  theme: 'system',
  locale: 'zh-CN',
  defaultSystemPrompt: '',
  sidebarCollapsed: false,
}

export const useConfigStore = defineStore('config', () => {
  // ---- State ----

  const config = ref<AppConfig>({ ...defaultConfig })

  // ---- Actions ----

  /** 从存储加载配置 */
  async function loadConfig(): Promise<void> {
    const stored = await storage.get<AppConfig>('config')
    if (stored) {
      config.value = { ...defaultConfig, ...stored }
    }
  }

  /** 保存配置到存储 */
  async function saveConfig(): Promise<void> {
    await storage.set('config', config.value)
  }

  /** 更新配置 */
  async function updateConfig(updates: Partial<AppConfig>): Promise<void> {
    config.value = { ...config.value, ...updates }
    await saveConfig()
  }

  /** 切换侧边栏折叠状态 */
  async function toggleSidebar(): Promise<void> {
    config.value.sidebarCollapsed = !config.value.sidebarCollapsed
    await saveConfig()
  }

  /** 设置主题 */
  async function setTheme(theme: AppConfig['theme']): Promise<void> {
    config.value.theme = theme
    await saveConfig()
    applyTheme(theme)
  }

  /** 应用主题到 DOM */
  function applyTheme(theme: AppConfig['theme']): void {
    const el = document.documentElement
    if (theme === 'dark') {
      el.classList.add('dark')
    } else if (theme === 'light') {
      el.classList.remove('dark')
    } else {
      // system: 跟随系统
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      el.classList.toggle('dark', prefersDark)
    }
  }

  return {
    config,
    loadConfig,
    updateConfig,
    toggleSidebar,
    setTheme,
    applyTheme,
  }
})
