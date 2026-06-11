<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import CodeBlock from './CodeBlock.vue'
import KaTeX from './KaTeX.vue'
import MermaidRenderer from './MermaidRenderer.vue'

const props = defineProps<{
  content: string
}>()

interface Part {
  type: 'text' | 'code' | 'mermaid' | 'katex-block' | 'katex-inline'
  content: string
  lang?: string
}

// 将内容分割为多个部分
function splitContent(content: string): Part[] {
  const parts: Part[] = []
  let remaining = content

  // 匹配顺序：代码块 > 块级公式 > 行内公式
  const regex = /```(\w*)\n([\s\S]*?)```|\$\$([\s\S]*?)\$\$|\$([^\$\n]+?)\$/g

  let lastIndex = 0
  let match

  while ((match = regex.exec(content)) !== null) {
    // 添加匹配前的文本
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: content.slice(lastIndex, match.index) })
    }

    if (match[1] !== undefined || match[2] !== undefined) {
      // 代码块
      const lang = match[1] || ''
      const code = match[2].trim()
      if (lang === 'mermaid') {
        parts.push({ type: 'mermaid', content: code })
      } else {
        parts.push({ type: 'code', content: code, lang })
      }
    } else if (match[3] !== undefined) {
      // 块级公式
      parts.push({ type: 'katex-block', content: match[3].trim() })
    } else if (match[4] !== undefined) {
      // 行内公式
      parts.push({ type: 'katex-inline', content: match[4].trim() })
    }

    lastIndex = match.index + match[0].length
  }

  // 添加剩余文本
  if (lastIndex < content.length) {
    parts.push({ type: 'text', content: content.slice(lastIndex) })
  }

  // 如果没有任何匹配，整个内容作为文本
  if (parts.length === 0) {
    parts.push({ type: 'text', content })
  }

  return parts
}

const parts = computed(() => splitContent(props.content))

// 渲染 markdown 文本
function renderMarkdown(text: string): string {
  try {
    return marked(text) as string
  } catch {
    return text
  }
}
</script>

<template>
  <div class="markdown-body">
    <template v-for="(part, i) in parts" :key="i">
      <!-- 代码块 -->
      <CodeBlock v-if="part.type === 'code'" :code="part.content" :language="part.lang" />
      <!-- Mermaid -->
      <MermaidRenderer v-else-if="part.type === 'mermaid'" :code="part.content" />
      <!-- 块级公式 -->
      <div v-else-if="part.type === 'katex-block'" class="katex-block">
        <KaTeX :expression="part.content" :display-mode="true" />
      </div>
      <!-- 行内公式（需要和周围文本混合） -->
      <span v-else-if="part.type === 'katex-inline'" class="katex-inline">
        <KaTeX :expression="part.content" :display-mode="false" />
      </span>
      <!-- 普通文本 -->
      <div v-else v-html="renderMarkdown(part.content)" />
    </template>
  </div>
</template>

<style scoped>
.markdown-body {
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  margin: 16px 0 8px;
  font-weight: 600;
  line-height: 1.4;
}

.markdown-body :deep(h1) { font-size: 1.5em; }
.markdown-body :deep(h2) { font-size: 1.3em; }
.markdown-body :deep(h3) { font-size: 1.1em; }

.markdown-body :deep(p) {
  margin: 8px 0;
}

.markdown-body :deep(blockquote) {
  margin: 8px 0;
  padding: 8px 16px;
  border-left: 4px solid #dcdfe6;
  background: #f5f7fa;
  color: #606266;
}

.markdown-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
}

.markdown-body :deep(th),
.markdown-body :deep(td) {
  padding: 8px 12px;
  border: 1px solid #ebeef5;
  text-align: left;
}

.markdown-body :deep(th) {
  background: #f5f7fa;
  font-weight: 600;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 24px;
  margin: 8px 0;
}

.markdown-body :deep(li) {
  margin: 4px 0;
}

.markdown-body :deep(hr) {
  border: none;
  border-top: 1px solid #ebeef5;
  margin: 16px 0;
}

.markdown-body :deep(code) {
  padding: 2px 6px;
  background: #f0f2f5;
  border-radius: 4px;
  font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
  font-size: 13px;
}

.katex-block {
  margin: 16px 0;
  text-align: center;
  overflow-x: auto;
}

.katex-inline {
  display: inline;
}
</style>
