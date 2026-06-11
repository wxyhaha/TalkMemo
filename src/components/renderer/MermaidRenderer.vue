<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue'
import mermaid from 'mermaid'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  code: string
}>()

const containerRef = ref<HTMLElement | null>(null)
const svg = ref('')
const error = ref('')
const loading = ref(true)

let idCounter = 0

// 初始化 mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'sans-serif',
})

async function render() {
  if (!props.code.trim()) return

  loading.value = true
  error.value = ''

  try {
    const id = `mermaid-${Date.now()}-${idCounter++}`
    const { svg: renderedSvg } = await mermaid.render(id, props.code.trim())
    svg.value = renderedSvg
  } catch (e) {
    error.value = e instanceof Error ? e.message : '渲染失败'
    svg.value = ''
  } finally {
    loading.value = false
  }
}

function exportPng() {
  if (!svg.value || !containerRef.value) return

  const svgEl = containerRef.value.querySelector('svg')
  if (!svgEl) return

  const svgData = new XMLSerializer().serializeToString(svgEl)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const img = new Image()

  img.onload = () => {
    canvas.width = img.width * 2
    canvas.height = img.height * 2
    ctx.scale(2, 2)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, img.width, img.height)
    ctx.drawImage(img, 0, 0)

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'mermaid-diagram.png'
      a.click()
      URL.revokeObjectURL(url)
    })
  }

  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
}

onMounted(render)
watch(() => props.code, render)
</script>

<template>
  <div class="mermaid-container">
    <div v-if="loading" class="mermaid-loading">渲染中...</div>
    <div v-else-if="error" class="mermaid-error">
      <p>渲染失败: {{ error }}</p>
      <pre>{{ code }}</pre>
    </div>
    <div v-else class="mermaid-content">
      <div ref="containerRef" class="mermaid-svg" v-html="svg" />
      <div class="mermaid-actions">
        <el-button text size="small" @click="exportPng">导出 PNG</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mermaid-container {
  margin: 12px 0;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.mermaid-loading,
.mermaid-error {
  padding: 16px;
  text-align: center;
  font-size: 13px;
}

.mermaid-error {
  color: #f56c6c;
}

.mermaid-error pre {
  margin-top: 8px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  overflow-x: auto;
}

.mermaid-content {
  background: #fff;
}

.mermaid-svg {
  padding: 16px;
  overflow-x: auto;
  text-align: center;
}

.mermaid-svg :deep(svg) {
  max-width: 100%;
  height: auto;
}

.mermaid-actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px;
  border-top: 1px solid #e4e7ed;
  background: #fafafa;
}
</style>
