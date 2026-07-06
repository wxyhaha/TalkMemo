// ============================================================
// useDocuments — upload/parse/manage documents per session
// ============================================================

import { ref, computed } from "vue"
import type { UploadedDoc } from "@/types"
import { storage } from "@/utils/storage"
import { generateId } from "@/utils/id"
import { parseFile, getDocType } from "@/utils/fileParser"

const KB = 1024
const MB = KB * 1024
const MAX_FILE_SIZE = 10 * MB

function formatSize(bytes: number): string {
  if (bytes < KB) return bytes + " B"
  if (bytes < MB) return (bytes / KB).toFixed(1) + " KB"
  return (bytes / MB).toFixed(1) + " MB"
}

export function useDocuments() {
  const documents = ref<UploadedDoc[]>([])
  const selectedDocIds = ref<Set<string>>(new Set())
  const loading = ref(false)

  async function loadDocs(sessionId: string) {
    if (!sessionId) return
    const all = await storage.get<Record<string, UploadedDoc[]>>("documents")
    documents.value = all?.[sessionId] ?? []
  }

  async function saveDocs(sessionId: string) {
    if (!sessionId) return
    const all = (await storage.get<Record<string, UploadedDoc[]>>("documents")) ?? {}
    all[sessionId] = documents.value
    await storage.set("documents", all)
  }

  async function addDoc(sessionId: string, file: File): Promise<string | null> {
    const type = getDocType(file.name)
    if (!type) return "不支持的文件类型"
    if (file.size > MAX_FILE_SIZE) return "文件太大，最大支持 10MB"

    loading.value = true
    try {
      const result = await parseFile(file)
      if (!result.ok) return result.error || "解析失败"

      const doc: UploadedDoc = {
        id: generateId(),
        sessionId,
        name: file.name,
        type,
        content: result.content,
        size: file.size,
        addedAt: Date.now(),
      }
      documents.value.push(doc)
      selectedDocIds.value.add(doc.id)
      await saveDocs(sessionId)
      return null
    } finally {
      loading.value = false
    }
  }

  async function removeDoc(sessionId: string, docId: string) {
    documents.value = documents.value.filter((d) => d.id !== docId)
    selectedDocIds.value.delete(docId)
    await saveDocs(sessionId)
  }

  function toggleDoc(docId: string) {
    if (selectedDocIds.value.has(docId)) {
      selectedDocIds.value.delete(docId)
    } else {
      selectedDocIds.value.add(docId)
    }
  }

  function getSelectedContent(): string {
    return documents.value
      .filter((d) => selectedDocIds.value.has(d.id))
      .map((d) => {
        return `===== ${d.name} =====
${d.content}
===== ${d.name} END =====`
      })
      .join("\n\n")
  }

  const selectedDocs = computed(() =>
    documents.value.filter((d) => selectedDocIds.value.has(d.id))
  )

  return {
    documents,
    selectedDocIds,
    selectedDocs,
    loading,
    loadDocs,
    addDoc,
    removeDoc,
    toggleDoc,
    getSelectedContent,
    formatSize,
  }
}
