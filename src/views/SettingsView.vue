<script setup lang="ts">
import { useConfigStore } from "@/stores/config"
import { useProviderStore } from "@/stores/provider"
import ProviderManager from "@/components/settings/ProviderManager.vue"
import { Setting, Connection, Monitor } from "@element-plus/icons-vue"

const configStore = useConfigStore()
const providerStore = useProviderStore()

function getModelName(): string {
  const provider = providerStore.activeProvider
  if (!provider) return "未选择"
  const modelId = providerStore.activeModelId
  return modelId || provider.customModels?.[0]?.name || "默认模型"
}
</script>

<template>
  <div class="settings-view">
    <div class="settings-header">
      <h2>设置</h2>
      <p>管理您的应用配置</p>
    </div>

    <div class="settings-sections">
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Monitor /></el-icon>
            <span>外观</span>
          </div>
        </template>
        <el-form label-position="top">
          <el-form-item label="主题">
            <el-radio-group
              :model-value="configStore.config.theme"
              @change="configStore.setTheme($event as any)"
            >
              <el-radio-button value="light">浅色</el-radio-button>
              <el-radio-button value="dark">深色</el-radio-button>
              <el-radio-button value="system">跟踪系统</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Connection /></el-icon>
            <span>Provider 管理</span>
            <el-tag v-if="providerStore.activeProvider" type="success" effect="plain" size="small" round>
              {{ providerStore.activeProvider.name }}
            </el-tag>
          </div>
        </template>
        <ProviderManager />
      </el-card>

      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-header">
            <el-icon :size="18"><Setting /></el-icon>
            <span>默认设置</span>
          </div>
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
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.settings-view {
  max-width: 680px;
  margin: 0 auto;
  padding: $spacing-xl;
}

.settings-header {
  margin-bottom: $spacing-xl;

  h2 {
    font-size: 24px;
    font-weight: 700;
    color: $text-color-primary;
    margin-bottom: $spacing-xs;
  }

  p {
    font-size: 14px;
    color: $text-color-secondary;
  }
}

.settings-sections {
  @include flex-column;
  gap: $spacing-md;
}

.settings-card {
  :deep(.el-card__header) {
    border-bottom-color: $border-color-base;
    padding: $spacing-md $spacing-lg;
  }

  :deep(.el-card__body) {
    padding: $spacing-lg;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  font-size: 15px;
  font-weight: 600;
  color: $text-color-primary;
}
</style>
