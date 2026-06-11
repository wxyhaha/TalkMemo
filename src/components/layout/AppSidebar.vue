<script setup lang="ts">
import { useSessionStore } from '@/stores/session'
import { useProviderStore } from '@/stores/provider'
import { useRouter } from 'vue-router'
import { formatTime } from '@/utils/format'
import { ElMessage } from 'element-plus'

const sessionStore = useSessionStore()
const providerStore = useProviderStore()
const router = useRouter()

async function createNewSession() {
  // 如果没有启用的 Provider，跳转设置页
  if (providerStore.enabledProviders.length === 0) {
    ElMessage.warning('请先配置一个 Provider')
    router.push({ name: 'settings' })
    return
  }

  // 如果没有选中的 Provider，自动选第一个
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

function selectSession(sessionId: string) {
  sessionStore.setActiveSession(sessionId)
  router.push({ name: 'chat', params: { sessionId } })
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
      <el-button type="primary" class="new-chat-btn" @click="createNewSession">
        + 新建对话
      </el-button>
    </div>

    <div class="sidebar-search">
      <el-input placeholder="搜索对话..." clearable @input="handleSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="sidebar-content">
      <div
        v-for="session in sessionStore.filteredSessions"
        :key="session.id"
        class="session-item"
        :class="{ active: session.id === sessionStore.activeSessionId }"
        @click="selectSession(session.id)"
      >
        <div class="session-info">
          <div class="session-title">{{ session.title }}</div>
          <div class="session-meta">
            <span>{{ formatTime(session.updatedAt) }}</span>
            <span>{{ session.messageCount }} 条</span>
          </div>
        </div>
        <el-button type="danger" link class="delete-btn" @click="deleteSession(session.id, $event)">
          删除
        </el-button>
      </div>

      <el-empty v-if="sessionStore.filteredSessions.length === 0" description="暂无对话" />
    </div>
  </aside>
</template>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.sidebar {
  @include flex-column;
  height: 100%;
  background-color: $bg-color-white;
  border-right: 1px solid $border-color-lighter;
  width: $sidebar-width;
}

.sidebar-header {
  padding: $spacing-md;
  border-bottom: 1px solid $border-color-lighter;
}

.new-chat-btn {
  width: 100%;
}

.sidebar-search {
  padding: $spacing-sm $spacing-md;
  border-bottom: 1px solid $border-color-lighter;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-sm;
  @include scrollbar-thin;
}

.session-item {
  @include flex-between;
  padding: $spacing-sm $spacing-md;
  border-radius: $border-radius-base;
  cursor: pointer;
  transition: background-color 0.15s;
  margin-bottom: 2px;
  align-items: center;

  &:hover {
    background-color: $bg-color-page;

    .delete-btn {
      opacity: 1;
    }
  }

  &.active {
    background-color: #ecf5ff;
    color: $color-primary;
  }
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-title {
  font-size: 14px;
  @include text-ellipsis;
  margin-bottom: 2px;
}

.session-meta {
  font-size: 12px;
  color: $text-color-secondary;
  display: flex;
  gap: $spacing-sm;
}

.delete-btn {
  opacity: 0;
  transition: opacity 0.15s;
}
</style>
