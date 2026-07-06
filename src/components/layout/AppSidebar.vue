<script setup lang="ts">
import { useSessionStore } from "@/stores/session"
import { useProviderStore } from "@/stores/provider"
import { useRouter } from "vue-router"
import { formatTime } from "@/utils/format"
import { ElMessage } from "element-plus"
import { ChatLineSquare, Search, Delete, Plus } from "@element-plus/icons-vue"

const sessionStore = useSessionStore()
const providerStore = useProviderStore()
const router = useRouter()

async function createNewSession() {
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

function selectSession(sessionId: string) {
  sessionStore.setActiveSession(sessionId)
  router.push({ name: "chat", params: { sessionId } })
}

function deleteSession(sessionId: string, event: Event) {
  event.stopPropagation()
  sessionStore.deleteSession(sessionId)
}

function handleSearch(value: string) {
  sessionStore.setFilter({ keyword: value || undefined })
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-brand">
        <span class="brand-icon">T</span>
        <span class="brand-text">TalkMemo</span>
      </div>
      <el-button type="primary" class="new-chat-btn" @click="createNewSession" round>
        <el-icon><Plus /></el-icon>
        <span>新建对话</span>
      </el-button>
    </div>

    <div class="sidebar-search">
      <el-input
        placeholder="搜索对话..."
        clearable
        @input="handleSearch"
        :prefix-icon="Search"
      />
    </div>

    <div class="sidebar-content">
      <div v-if="sessionStore.filteredSessions.length === 0" class="empty-state">
        <el-empty :image-size="80" description="暂无对话" />
      </div>

      <div
        v-for="session in sessionStore.filteredSessions"
        :key="session.id"
        class="session-item"
        :class="{ active: session.id === sessionStore.activeSessionId }"
        @click="selectSession(session.id)"
      >
        <div class="session-avatar">
          <ChatLineSquare />
        </div>
        <div class="session-info">
          <div class="session-title">{{ session.title }}</div>
          <div class="session-meta">
            <span>{{ formatTime(session.updatedAt) }}</span>
            <span class="dot">·</span>
            <span>{{ session.messageCount }} 条</span>
          </div>
        </div>
        <el-button
          type="danger"
          link
          class="delete-btn"
          @click="deleteSession(session.id, $event)"
          :icon="Delete"
        />
      </div>
    </div>
  </aside>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.sidebar {
  @include flex-column;
  height: 100%;
  background-color: $bg-color-white;
  border-right: 1px solid $border-color-base;
  width: $sidebar-width;
  flex-shrink: 0;
}

.sidebar-header {
  padding: $spacing-md;
  border-bottom: 1px solid $border-color-base;
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: $color-primary;
  color: white;
  font-size: 16px;
  font-weight: 800;
}

.brand-text {
  font-size: 16px;
  font-weight: 700;
  color: $text-color-primary;
}

.new-chat-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.sidebar-search {
  padding: $spacing-sm $spacing-md;
  border-bottom: 1px solid $border-color-base;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-sm;
  @include scrollbar-thin;
}

.empty-state {
  padding: $spacing-xl 0;
}

.session-item {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: $spacing-sm $spacing-md;
  border-radius: $border-radius-small;
  cursor: pointer;
  transition: all 0.15s ease;
  margin-bottom: 2px;

  &:hover {
    background-color: $bg-color-hover;
    .delete-btn {
      opacity: 1;
    }
  }

  &.active {
    background-color: $color-primary-bg;
    .session-title {
      color: $color-primary;
      font-weight: 600;
    }
    .session-avatar {
      color: $color-primary;
    }
  }
}

.session-avatar {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: $bg-color-hover;
  color: $text-color-secondary;
  font-size: 16px;
}

.active .session-avatar {
  background: $color-primary-bg;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-title {
  font-size: 14px;
  @include text-ellipsis;
  margin-bottom: 2px;
  color: $text-color-primary;
}

.session-meta {
  font-size: 12px;
  color: $text-color-secondary;
  display: flex;
  align-items: center;
  gap: 4px;
}

.dot {
  color: $text-color-placeholder;
}

.delete-btn {
  opacity: 0;
  transition: opacity 0.15s ease;
  flex-shrink: 0;
}
</style>
