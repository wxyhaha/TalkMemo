// ============================================================
// Xiaomi MiMo Provider 实现
// ============================================================

import type { ProviderConfig, ModelInfo } from '@/types'
import { BaseOpenAIProvider } from '../base'

export class XiaomimimoProvider extends BaseOpenAIProvider {
  readonly id = 'xiaomimimo'
  readonly type = 'xiaomimimo' as const
  readonly name = 'Xiaomimimo'

  protected readonly defaultModels: ModelInfo[] = [
    { id: 'mimo-v2.5-pro', name: 'MiMo v2.5 Pro', contextLength: 1000000, streamSupport: true },
  ]

  constructor(config: ProviderConfig) {
    super({
      baseUrl: 'https://api.xiaomi.com/mimo/v1',
      ...config,
      id: 'xiaomimimo',
      type: 'xiaomimimo',
      name: 'Xiaomimimo',
    })
  }
}
