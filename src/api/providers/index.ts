// ============================================================
// Provider 注册中心
// ============================================================

import type { ProviderType, ProviderRegistration } from '@/types'
import { DeepSeekProvider } from './deepseek'
import { XiaomimimoProvider } from './xiaomimimo'

/** Provider 注册表 */
const registry = new Map<ProviderType, ProviderRegistration>()

/** 注册 Provider */
function register(registration: ProviderRegistration): void {
  registry.set(registration.type, registration)
}

// ---- 注册内置 Provider ----
register({
  type: 'deepseek',
  name: 'DeepSeek',
  description: 'DeepSeek AI 大模型',
  factory: (config) => new DeepSeekProvider(config),
})

register({
  type: 'xiaomimimo',
  name: 'Xiaomimimo',
  description: 'Xiaomi MiMo 大模型',
  factory: (config) => new XiaomimimoProvider(config),
})

// ---- 导出 ----

/** 获取所有已注册的 Provider 类型 */
export function getRegisteredTypes(): ProviderRegistration[] {
  return Array.from(registry.values())
}

/** 根据类型获取 Provider 注册信息 */
export function getProviderRegistration(type: ProviderType): ProviderRegistration | undefined {
  return registry.get(type)
}

/** 根据配置创建 Provider 实例 */
export function createProvider(type: ProviderType, config: import('@/types').ProviderConfig) {
  const registration = registry.get(type)
  if (!registration) {
    throw new Error(`Unknown provider type: ${type}`)
  }
  return registration.factory(config)
}

export { DeepSeekProvider, XiaomimimoProvider }
