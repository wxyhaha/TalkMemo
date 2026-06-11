<script setup lang="ts">
import { useConfigStore } from '@/stores/config'
import { useProviderStore } from '@/stores/provider'
import { useRouter } from 'vue-router'

const configStore = useConfigStore()
const providerStore = useProviderStore()
const router = useRouter()

function goToSettings() {
  router.push({ name: 'settings' })
}

function goToHome() {
  router.push({ name: 'home' })
}
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <el-button :icon="Fold" text @click="configStore.toggleSidebar()" />
      <span class="app-title" @click="goToHome">TalkMemo</span>
      <el-tag v-if="providerStore.activeProvider" type="success" size="small">
        {{ providerStore.activeProvider.name }}
      </el-tag>
    </div>

    <div class="header-right">
      <el-button type="primary" @click="goToSettings">设置</el-button>
    </div>
  </header>
</template>

<script lang="ts">
import { Fold } from '@element-plus/icons-vue'
export default { components: { Fold } }
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.app-header {
  @include flex-between;
  height: $header-height;
  padding: 0 $spacing-md;
  background-color: $bg-color-white;
  border-bottom: 1px solid $border-color-lighter;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.app-title {
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: $color-primary;
  }
}
</style>
