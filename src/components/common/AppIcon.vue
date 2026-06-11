<script setup lang="ts">
defineProps<{
  /** Element Plus 图标组件 */
  icon?: string
  /** 图标大小 */
  size?: number | string
}>()
</script>

<template>
  <el-icon :size="size ?? 18" class="app-icon">
    <slot />
  </el-icon>
</template>

<style scoped lang="scss">
.app-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
