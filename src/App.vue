<script setup lang="ts">
import { onMounted } from 'vue'
import { useConfigStore } from '@/stores/config'
import { useProviderStore } from '@/stores/provider'
import { useSessionStore } from '@/stores/session'
import AppLayout from '@/components/layout/AppLayout.vue'

const configStore = useConfigStore()
const providerStore = useProviderStore()
const sessionStore = useSessionStore()

onMounted(async () => {
  // 初始化：加载所有持久化数据
  await Promise.all([
    configStore.loadConfig(),
    providerStore.loadProviders(),
    sessionStore.loadSessions(),
  ])

  // 应用主题
  configStore.applyTheme(configStore.config.theme)
})
</script>

<template>
  <el-config-provider>
    <AppLayout>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </AppLayout>
  </el-config-provider>
</template>

<style lang="scss">
@use '@/styles/global.scss';
</style>
