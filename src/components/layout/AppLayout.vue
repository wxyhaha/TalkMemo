<script setup lang="ts">
import { useConfigStore } from "@/stores/config"
import AppHeader from "./AppHeader.vue"
import AppSidebar from "./AppSidebar.vue"

const configStore = useConfigStore()
</script>

<template>
  <div class="app-layout">
    <transition name="slide-right">
      <AppSidebar v-show="!configStore.config.sidebarCollapsed" />
    </transition>
    <div class="app-main">
      <AppHeader />
      <main class="app-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.app-layout {
  @include flex-row;
  height: 100%;
  overflow: hidden;
}

.app-main {
  @include flex-column;
  flex: 1;
  min-width: 0;
  height: 100%;
}

.app-content {
  flex: 1;
  overflow-y: auto;
  @include scrollbar-thin;
  background-color: $bg-color-page;
}
</style>
