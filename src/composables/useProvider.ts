// ============================================================
// useProvider - Provider 使用组合式函数
// ============================================================

import { computed } from 'vue'
import { useProviderStore } from '@/stores/provider'

/**
 * 获取当前活跃的 Provider 实例和相关操作
 */
export function useProvider() {
  const store = useProviderStore()

  const currentProvider = computed(() => store.activeProviderInstance)
  const currentModelId = computed(() => store.activeModelId)
  const providerList = computed(() => store.enabledProviders)

  function selectProvider(providerId: string, modelId?: string) {
    store.setActiveProvider(providerId, modelId)
  }

  return {
    currentProvider,
    currentModelId,
    providerList,
    selectProvider,
  }
}
