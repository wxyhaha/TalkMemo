// ============================================================
// Provider 状态管理
// ============================================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ProviderConfig, ProviderType, IProvider, ModelInfo } from '@/types'
import { createProvider, getRegisteredTypes } from '@/api'
import { storage } from '@/utils/storage'

export const useProviderStore = defineStore('provider', () => {
  // ---- State ----

  /** 所有 Provider 配置 */
  const providers = ref<ProviderConfig[]>([])

  /** 当前激活的 Provider ID */
  const activeProviderId = ref<string>('')

  /** 当前激活的模型 ID */
  const activeModelId = ref<string>('')

  /** Provider 实例缓存 */
  const instanceCache = new Map<string, IProvider>()

  // ---- Getters ----

  /** 已启用的 Provider 配置列表 */
  const enabledProviders = computed(() => providers.value.filter((p) => p.enabled))

  /** 获取当前激活的 Provider 配置 */
  const activeProvider = computed(() =>
    providers.value.find((p) => p.id === activeProviderId.value),
  )

  /** 获取当前激活的 Provider 实例 */
  const activeProviderInstance = computed((): IProvider | undefined => {
    const config = activeProvider.value
    if (!config) return undefined

    if (!instanceCache.has(config.id)) {
      instanceCache.set(config.id, createProvider(config.type, config))
    }
    return instanceCache.get(config.id)
  })

  /** 当前 Provider 支持的模型列表 */
  const activeModels = computed((): ModelInfo[] => {
    const config = activeProvider.value
    if (!config) return []
    if (config.customModels && config.customModels.length > 0) {
      return config.customModels
    }
    // 返回默认模型（由实例提供）
    return []
  })

  // ---- Actions ----

  /** 从存储加载 Provider 配置 */
  async function loadProviders(): Promise<void> {
    const stored = await storage.get<ProviderConfig[]>('providers')
    if (stored) {
      providers.value = stored
    }
  }

  /** 保存 Provider 配置到存储 */
  async function saveProviders(): Promise<void> {
    await storage.set('providers', providers.value)
  }

  /** 添加新 Provider */
  async function addProvider(config: ProviderConfig): Promise<void> {
    providers.value.push(config)
    await saveProviders()
  }

  /** 更新 Provider 配置 */
  async function updateProvider(id: string, updates: Partial<ProviderConfig>): Promise<void> {
    const index = providers.value.findIndex((p) => p.id === id)
    if (index !== -1) {
      providers.value[index] = { ...providers.value[index], ...updates }
      instanceCache.delete(id)
      await saveProviders()
    }
  }

  /** 删除 Provider */
  async function removeProvider(id: string): Promise<void> {
    providers.value = providers.value.filter((p) => p.id !== id)
    instanceCache.delete(id)
    if (activeProviderId.value === id) {
      activeProviderId.value = enabledProviders.value[0]?.id ?? ''
    }
    await saveProviders()
  }

  /** 设置当前激活的 Provider */
  function setActiveProvider(providerId: string, modelId?: string): void {
    activeProviderId.value = providerId
    if (modelId) {
      activeModelId.value = modelId
    }
  }

  /** 获取所有已注册的 Provider 类型（用于新添加时选择） */
  function getAvailableProviderTypes() {
    return getRegisteredTypes()
  }

  return {
    // State
    providers,
    activeProviderId,
    activeModelId,
    // Getters
    enabledProviders,
    activeProvider,
    activeProviderInstance,
    activeModels,
    // Actions
    loadProviders,
    addProvider,
    updateProvider,
    removeProvider,
    setActiveProvider,
    getAvailableProviderTypes,
  }
})
