<script setup lang="ts">
import { useConfigStore } from "@/stores/config"
import { useProviderStore } from "@/stores/provider"
import { useRouter } from "vue-router"
import { Fold, Expand, Setting, ChatLineSquare } from "@element-plus/icons-vue"

const configStore = useConfigStore()
const providerStore = useProviderStore()
const router = useRouter()

function goToSettings() {
  router.push({ name: "settings" })
}

function goToHome() {
  router.push({ name: "home" })
}
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <el-button
        :icon="configStore.config.sidebarCollapsed ? Expand : Fold"
        text
        @click="configStore.toggleSidebar()"
        class="toggle-btn"
      />
      <div class="app-brand" @click="goToHome">
        <ChatLineSquare class="brand-logo" />
        <span class="app-title">TalkMemo</span>
      </div>
      <el-tag v-if="providerStore.activeProvider" type="success" effect="plain" size="small" round>
        {{ providerStore.activeProvider.name }}
      </el-tag>
    </div>

    <div class="header-right">
      <el-button text class="header-action" @click="goToSettings">
        <el-icon><Setting /></el-icon>
        <span>设置</span>
      </el-button>
    </div>
  </header>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.app-header {
  @include flex-between;
  height: $header-height;
  padding: 0 $spacing-md;
  background-color: $bg-color-white;
  border-bottom: 1px solid $border-color-base;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.app-brand {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: $border-radius-small;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: $bg-color-hover;
  }
}

.brand-logo {
  color: $color-primary;
  font-size: 20px;
}

.app-title {
  font-size: 16px;
  font-weight: 700;
  color: $text-color-primary;
}

.toggle-btn {
  color: $text-color-secondary;
  &:hover {
    color: $text-color-primary;
    background-color: $bg-color-hover;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.header-action {
  display: flex;
  align-items: center;
  gap: 4px;
  color: $text-color-secondary;
  font-size: 13px;

  &:hover {
    color: $text-color-primary;
    background-color: $bg-color-hover;
  }
}
</style>
