// ============================================================
// File Parser — 读取并解析上传的文档
// ============================================================

/** 支持的文件类型 */
export type DocType = "txt" | "pdf" | "md"

const KB = 1024
const MB = KB * 1024
const MAX_FILE_SIZE = 10 * MB

/** 判断文件类型 */
export function getDocType(name: string): DocType | null {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "txt") return "txt"
  if (ext === "md" || ext === "markdown") return "md"
  if (ext === "pdf") return "pdf"
  return null
}

export interface ParseResult {
  ok: boolean
  content: string
  error?: string
}

/** 解析文件内容为纯文本 */
export async function parseFile(file: File): Promise<ParseResult> {
  const type = getDocType(file.name)
  if (!type) {
    return { ok: false, content: "", error: "不支持的文件类型，请上传 .txt / .md / .pdf 文件" }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, content: "", error: "文件太大，最大支持 10MB" }
  }

  try {
    if (type === "pdf") {
      return await parsePDF(file)
    }
    return await parseText(file)
  } catch (e) {
    return { ok: false, content: "", error: "解析失败：" + (e instanceof Error ? e.message : String(e)) }
  }
}

/** 解析纯文本文件（txt / md）*/
async function parseText(file: File): Promise<ParseResult> {
  const text = await file.text()
  return { ok: true, content: text }
}

/** 解析 PDF（使用 FileReader 读取二进制，尝试基础解码）*/
async function parsePDF(file: File): Promise<ParseResult> {
  // 先用 FileReader 读成 ArrayBuffer
  const buf = await file.arrayBuffer()
  const uint8 = new Uint8Array(buf)

  // 尝试提取 PDF 中的文本内容（基础方法）
  let raw = ""
  for (let i = 0; i < uint8.length; i++) {
    raw += String.fromCharCode(uint8[i])
  }

  // 用正则捞取 PDF 流之间的文本
  // BT ... ET 之间的内容通常是文本
  const textBlocks: string[] = []
  const btRegex = /BT[sS]*?ET/g
  let match
  while ((match = btRegex.exec(raw)) !== null) {
    const block = match[0]
    // 提取括号中的文本
    const parenRegex = /\(([^)]*)\)/g
    let pm
    while ((pm = parenRegex.exec(block)) !== null) {
      textBlocks.push(pm[1])
    }
  }

  const result = textBlocks.join("\n").trim()
  if (result.length > 0) {
    return { ok: true, content: result }
  }

  // 如果正则提取不到，尝试直接输出原文字符
  // 过滤掉不可读字符
  let readable = ""
  for (let i = 0; i < uint8.length && readable.length < 50000; i++) {
    var code = uint8[i]
    if ((code >= 32 && code <= 126) || code === 10 || code === 13 || code >= 128) {
      readable += String.fromCharCode(code)
    }
  }
  readable = readable.trim()
  if (readable.length > 100) {
    return { ok: true, content: readable.substring(0, 50000) }
  }

  return { ok: false, content: "", error: "无法解析此 PDF 文件的文本内容，请尝试导出为 .txt 后上传" }
}
