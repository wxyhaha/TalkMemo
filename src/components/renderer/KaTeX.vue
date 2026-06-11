<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import katex from 'katex'

const props = defineProps<{
  expression: string
  displayMode?: boolean
}>()

const containerRef = ref<HTMLElement | null>(null)

function render() {
  if (!containerRef.value || !props.expression) return

  try {
    katex.render(props.expression, containerRef.value, {
      displayMode: props.displayMode ?? false,
      throwOnError: false,
      trust: true,
    })
  } catch {
    containerRef.value.textContent = props.expression
  }
}

onMounted(render)
watch(() => [props.expression, props.displayMode], render)
</script>

<template>
  <span
    ref="containerRef"
    class="katex-wrapper"
    :class="{ 'katex-display': displayMode }"
  />
</template>

<style scoped>
.katex-wrapper {
  display: inline;
}

.katex-display {
  display: block;
  text-align: center;
  margin: 16px 0;
  overflow-x: auto;
}
</style>
