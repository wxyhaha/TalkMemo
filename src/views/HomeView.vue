<script setup lang="ts">
import { useSessionStore } from "@/stores/session"
import { useProviderStore } from "@/stores/provider"
import { useRouter } from "vue-router"
import { ElMessage } from "element-plus"
import { ChatLineSquare, Setting, Connection, ChatDotSquare } from "@element-plus/icons-vue"

const sessionStore = useSessionStore()
const providerStore = useProviderStore()
const router = useRouter()

const features = [
  { icon: Connection, title: "多模型支持", desc: "DeepSeek、Xiaomimimo 等多种 AI 大模型" },
  { icon: ChatDotSquare, title: "多会话管理", desc: "高效管理对话历史，快速查找与切换" },
  { icon: ChatLineSquare, title: "流式响应", desc: "实时流式输出，体验顺畅对话" },
]

async function startNewChat() {
  if (providerStore.enabledProviders.length === 0) {
    ElMessage.warning("请先配置一个 Provider")
    router.push({ name: "settings" })
    return
  }
  if (!providerStore.activeProvider) {
    const first = providerStore.enabledProviders[0]
    providerStore.setActiveProvider(first.id, first.customModels?.[0]?.id)
  }
  const provider = providerStore.activeProvider!
  const session = await sessionStore.createSession({
    providerId: provider.id,
    modelId: providerStore.activeModelId || provider.customModels?.[0]?.id || "",
  })
  router.push({ name: "chat", params: { sessionId: session.id } })
}

function goToSettings() {
  router.push({ name: "settings" })
}
</script>

<template>
  <div class="home-view">
    <div class="home-content">
      <div class="hero">
        <div class="hero-badge">AI Chat Client</div>
        <h1 class="hero-title">
          <span>TalkMemo</span>
        </h1>
        <p class="hero-subtitle">智能对话助手</p>
        <p class="hero-desc">轻松说话，智能回答——打开智慧对话的新方式</p>

        <div class="hero-actions">
          <el-button type="primary" size="large" class="action-btn" @click="startNewChat" round>
            <el-icon style="margin-right:6px"><ChatLineSquare /></el-icon>
            开始新对话
          </el-button>
          <el-button size="large" class="action-btn" @click="goToSettings" round>
            <el-icon style="margin-right:6px"><Setting /></el-icon>
            设置
          </el-button>
        </div>

        <div v-if="providerStore.enabledProviders.length === 0" class="alert-box">
          <el-alert type="info" :closable="false" show-icon>
            <template #default>
              请先前往 <el-button type="primary" link @click="goToSettings">设置</el-button> 配置 Provider
            </template>
          </el-alert>
        </div>
      </div>

      <div class="features-section">
        <div class="section-label">Features</div>
        <div class="features-grid">
          <div v-for="f in features" :key="f.title" class="feature-card">
            <div class="feature-icon-wrap">
              <el-icon :size="24"><component :is="f.icon" /></el-icon>
            </div>
            <h3 class="feature-title">{{ f.title }}</h3>
            <p class="feature-desc">{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.home-view {
  position: relative;
  min-height: 100%;
  overflow-y: auto;
  @include scrollbar-thin;
}

.home-content {
  position: relative;
  z-index: 1;
  max-width: 720px;
  margin: 0 auto;
  padding: $spacing-3xl $spacing-lg;
}

.hero {
  text-align: center;
  padding: $spacing-2xl 0 $spacing-xl;
}

.hero-badge {
  display: inline-block;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
  color: $color-primary;
  background: $color-primary-bg;
  border-radius: 20px;
  letter-spacing: 0.5px;
  margin-bottom: $spacing-md;
  text-transform: uppercase;
}

.hero-title {
  font-size: 48px;
  font-weight: 800;
  margin-bottom: $spacing-sm;
  letter-spacing: -1px;
}

.hero-subtitle {
  font-size: 18px;
  color: $text-color-regular;
  font-weight: 500;
  margin-bottom: $spacing-sm;
}

.hero-desc {
  font-size: 15px;
  color: $text-color-secondary;
  max-width: 400px;
  margin: 0 auto $spacing-xl;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  gap: $spacing-md;
  justify-content: center;
  margin-bottom: $spacing-lg;
}

.action-btn {
  font-weight: 500;
  padding: 12px 28px;
}

.alert-box {
  max-width: 420px;
  margin: 0 auto;
}

.section-label {
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: $text-color-secondary;
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-bottom: $spacing-lg;
}

.features-section {
  padding: $spacing-xl 0;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
}

.feature-card {
  background: $bg-color-card;
  border: 1px solid $border-color-base;
  border-radius: $border-radius-base;
  padding: $spacing-lg;
  text-align: center;
  transition: all 0.25s ease;
  cursor: default;

  &:hover {
    border-color: $color-primary-light;
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }
}

.feature-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: $color-primary-bg;
  color: $color-primary;
  margin-bottom: $spacing-md;
}

.feature-title {
  font-size: 15px;
  font-weight: 600;
  color: $text-color-primary;
  margin-bottom: $spacing-xs;
}

.feature-desc {
  font-size: 13px;
  color: $text-color-secondary;
  line-height: 1.6;
}

@media (max-width: 640px) {
  .home-content {
    padding: $spacing-xl $spacing-md;
  }
  .hero-title {
    font-size: 32px;
  }
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>
