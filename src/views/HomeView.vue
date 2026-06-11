<script setup lang="ts">
import { useSessionStore } from '@/stores/session'
import { useProviderStore } from '@/stores/provider'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const sessionStore = useSessionStore()
const providerStore = useProviderStore()
const router = useRouter()

async function startNewChat() {
  if (providerStore.enabledProviders.length === 0) {
    ElMessage.warning('请先配置一个 Provider')
    router.push({ name: 'settings' })
    return
  }

  if (!providerStore.activeProvider) {
    const first = providerStore.enabledProviders[0]
    providerStore.setActiveProvider(first.id, first.customModels?.[0]?.id)
  }

  const provider = providerStore.activeProvider!
  const session = await sessionStore.createSession({
    providerId: provider.id,
    modelId: providerStore.activeModelId || provider.customModels?.[0]?.id || '',
  })
  router.push({ name: 'chat', params: { sessionId: session.id } })
}

function goToSettings() {
  router.push({ name: 'settings' })
}
</script>

<template>
  <div class="home-view">
    <div class="home-content">
      <h1>TalkMemo</h1>
      <p class="subtitle">智能对话助手</p>

      <div class="actions">
        <el-button type="primary" size="large" @click="startNewChat">
          开始新对话
        </el-button>
        <el-button size="large" @click="goToSettings">
          设置
        </el-button>
      </div>

      <div class="features">
        <el-card shadow="hover">
          <h3>多模型支持</h3>
          <p>DeepSeek、Xiaomimimo 等</p>
        </el-card>
        <el-card shadow="hover">
          <h3>多会话管理</h3>
          <p>高效管理对话历史</p>
        </el-card>
        <el-card shadow="hover">
          <h3>流式响应</h3>
          <p>实时流式输出</p>
        </el-card>
      </div>

      <el-alert v-if="providerStore.enabledProviders.length === 0" type="info" show-icon :closable="false">
        请先前往 <el-button type="primary" link @click="goToSettings">设置</el-button> 配置 Provider
      </el-alert>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.home-view {
  @include flex-center;
  height: 100%;
  padding: $spacing-xl;
}

.home-content {
  @include flex-column;
  align-items: center;
  text-align: center;
  max-width: 600px;

  h1 {
    font-size: 32px;
    font-weight: 700;
    margin-bottom: $spacing-sm;
  }

  .subtitle {
    font-size: 16px;
    color: $text-color-secondary;
    margin-bottom: $spacing-xl;
  }
}

.actions {
  display: flex;
  gap: $spacing-md;
  margin-bottom: $spacing-xl;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
  width: 100%;
  margin-bottom: $spacing-xl;

  h3 {
    font-size: 15px;
    margin-bottom: $spacing-xs;
  }

  p {
    font-size: 13px;
    color: $text-color-secondary;
  }
}
</style>
