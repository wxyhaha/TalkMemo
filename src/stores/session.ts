// ============================================================
// 会话状态管理
// ============================================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Session, CreateSessionParams, UpdateSessionParams, SessionFilter } from '@/types'
import { storage } from '@/utils/storage'
import { generateId } from '@/utils/id'

export const useSessionStore = defineStore('session', () => {
  // ---- State ----

  /** 所有会话列表 */
  const sessions = ref<Session[]>([])

  /** 当前激活的会话 ID */
  const activeSessionId = ref<string>('')

  /** 会话过滤条件 */
  const filter = ref<SessionFilter>({})

  // ---- Getters ----

  /** 当前激活的会话 */
  const activeSession = computed(() =>
    sessions.value.find((s) => s.id === activeSessionId.value),
  )

  /** 过滤后的会话列表 */
  const filteredSessions = computed(() => {
    let result = [...sessions.value]

    // 按关键词搜索
    if (filter.value.keyword) {
      const keyword = filter.value.keyword.toLowerCase()
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(keyword) ||
          (s.lastMessage && s.lastMessage.toLowerCase().includes(keyword)),
      )
    }

    // 按 Provider 过滤
    if (filter.value.providerId) {
      result = result.filter((s) => s.providerId === filter.value.providerId)
    }

    // 排序
    const sortBy = filter.value.sortBy ?? 'updatedAt'
    const descending = filter.value.descending ?? true
    result.sort((a, b) => {
      const cmp = a[sortBy] - b[sortBy]
      return descending ? -cmp : cmp
    })

    return result
  })

  // ---- Actions ----

  /** 从存储加载会话列表 */
  async function loadSessions(): Promise<void> {
    const stored = await storage.get<Session[]>('sessions')
    if (stored) {
      sessions.value = stored
    }
  }

  /** 保存会话列表到存储 */
  async function saveSessions(): Promise<void> {
    await storage.set('sessions', sessions.value)
  }

  /** 创建新会话 */
  async function createSession(params: CreateSessionParams): Promise<Session> {
    const now = Date.now()
    const session: Session = {
      id: generateId(),
      title: params.title ?? '新会话',
      providerId: params.providerId,
      modelId: params.modelId,
      systemPrompt: params.systemPrompt,
      createdAt: now,
      updatedAt: now,
      messageCount: 0,
    }

    sessions.value.unshift(session)
    activeSessionId.value = session.id
    await saveSessions()
    return session
  }

  /** 更新会话 */
  async function updateSession(id: string, params: UpdateSessionParams): Promise<void> {
    const index = sessions.value.findIndex((s) => s.id === id)
    if (index !== -1) {
      sessions.value[index] = {
        ...sessions.value[index],
        ...params,
        updatedAt: Date.now(),
      }
      await saveSessions()
    }
  }

  /** 删除会话 */
  async function deleteSession(id: string): Promise<void> {
    sessions.value = sessions.value.filter((s) => s.id !== id)
    if (activeSessionId.value === id) {
      activeSessionId.value = sessions.value[0]?.id ?? ''
    }
    await saveSessions()
  }

  /** 设置当前激活的会话 */
  function setActiveSession(id: string): void {
    activeSessionId.value = id
  }

  /** 更新会话过滤条件 */
  function setFilter(newFilter: Partial<SessionFilter>): void {
    filter.value = { ...filter.value, ...newFilter }
  }

  return {
    // State
    sessions,
    activeSessionId,
    filter,
    // Getters
    activeSession,
    filteredSessions,
    // Actions
    loadSessions,
    createSession,
    updateSession,
    deleteSession,
    setActiveSession,
    setFilter,
  }
})
