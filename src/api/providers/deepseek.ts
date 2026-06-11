// ============================================================
// DeepSeek Provider 实现
// ============================================================

import type { ProviderConfig, ModelInfo } from '@/types'
import { BaseOpenAIProvider } from '../base'

export class DeepSeekProvider extends BaseOpenAIProvider {
  readonly id = 'deepseek'
  readonly type = 'deepseek' as const
  readonly name = 'DeepSeek'

  protected readonly defaultModels: ModelInfo[] = [
    { id: 'deepseek-chat', name: 'DeepSeek-V3', contextLength: 65536, streamSupport: true },
    { id: 'deepseek-reasoner', name: 'DeepSeek-R1', contextLength: 65536, streamSupport: true },
  ]

  constructor(config: ProviderConfig) {
    super({
      baseUrl: 'https://api.deepseek.com/v1',
      ...config,
      id: 'deepseek',
      type: 'deepseek',
      name: 'DeepSeek',
    })
  }
}
