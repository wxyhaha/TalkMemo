<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { codeToHtml } from 'shiki'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  code: string
  language?: string
}>()

const copied = ref(false)
const collapsed = ref(false)
const html = ref('')

async function highlight() {
  try {
    html.value = await codeToHtml(props.code, {
      lang: props.language || 'text',
      theme: 'github-light',
    })
  } catch {
    html.value = await codeToHtml(props.code, { lang: 'text', theme: 'github-light' })
  }
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    ElMessage.success('已复制')
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    ElMessage.error('复制失败')
  }
}

onMounted(highlight)
watch(() => [props.code, props.language], highlight)
</script>

<template>
  <div class="code-block">
    <div class="code-header">
      <span class="code-lang">{{ language || 'text' }}</span>
      <div class="code-actions">
        <el-button text size="small" @click="collapsed = !collapsed">
          {{ collapsed ? '展开' : '收起' }}
        </el-button>
        <el-button text size="small" @click="copyCode">
          {{ copied ? '已复制' : '复制' }}
        </el-button>
      </div>
    </div>
    <div v-if="!collapsed" class="code-body" v-html="html" />
  </div>
</template>

<style scoped>
.code-block {
  border-radius: 8px;
  overflow: hidden;
  margin: 12px 0;
  border: 1px solid #e4e7ed;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.code-lang {
  font-size: 12px;
  color: #606266;
  font-family: monospace;
}

.code-actions {
  display: flex;
  gap: 4px;
}

.code-body {
  overflow-x: auto;
  max-height: 500px;
  overflow-y: auto;
}

.code-body :deep(pre) {
  margin: 0;
  padding: 16px;
  font-size: 13px;
  line-height: 1.6;
  background: #f6f8fa !important;
}

.code-body :deep(code) {
  font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
}
</style>
