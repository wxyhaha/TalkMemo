// ============================================================
// ID 生成工具
// ============================================================

/** 生成唯一 ID（基于时间戳 + 随机数） */
export function generateId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 10)
  return `${timestamp}-${random}`
}

/** 生成短 ID */
export function generateShortId(): string {
  return Math.random().toString(36).slice(2, 8)
}
