<script setup lang="ts">
import { useConfigStore } from '@/stores/config'
import { useProviderStore } from '@/stores/provider'
import ProviderManager from '@/components/settings/ProviderManager.vue'

const configStore = useConfigStore()
const providerStore = useProviderStore()

// 获取当前选中的模型名称
function getModelName(): string {
  const provider = providerStore.activeProvider
  if (!provider) return '未选择'
  const modelId = providerStore.activeModelId
  return modelId || provider.customModels?.[0]?.name || '默认模型'
}
</script>

<template>
  <div class="settings-view">
    <h2 class="settings-title">设置</h2>

    <!-- 外观设置 -->
    <el-card shadow="never" class="settings-section">
      <template #header>
        <span>外观</span>
      </template>

      <el-form label-position="top">
        <el-form-item label="主题">
          <el-radio-group
            :model-value="configStore.config.theme"
            @change="configStore.setTheme($event as any)"
          >
            <el-radio value="light">浅色</el-radio>
            <el-radio value="dark">深色</el-radio>
            <el-radio value="system">跟随系统</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Provider 管理 -->
    <el-card shadow="never" class="settings-section">
      <template #header>
        <div class="section-header">
          <span>Provider 管理</span>
          <el-tag v-if="providerStore.activeProvider" type="success" size="small">
            当前：{{ providerStore.activeProvider.name }}
          </el-tag>
        </div>
      </template>

      <ProviderManager />
    </el-card>

    <!-- 默认设置 -->
    <el-card shadow="never" class="settings-section">
      <template #header>
        <span>默认设置</span>
      </template>

      <el-form label-position="top">
        <el-form-item label="默认系统提示词">
          <el-input
            v-model="configStore.config.defaultSystemPrompt"
            type="textarea"
            :rows="3"
            placeholder="可选，设置后新建会话自动填入"
            @change="configStore.updateConfig({ defaultSystemPrompt: configStore.config.defaultSystemPrompt })"
          />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.settings-view {
  max-width: 640px;
  margin: 0 auto;
  padding: $spacing-lg;
}

.settings-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: $spacing-lg;
}

.settings-section {
  margin-bottom: $spacing-md;
}

.section-header {
  @include flex-between;
}
</style>
