/**
 * 生成唯一 ID
 * 使用 crypto.randomUUID() 作为首选方案，降级使用时间戳+随机数
 * @returns {string} 唯一标识符
 */
export function generateId() {
  // 优先使用 crypto.randomUUID()
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  
  // 降级方案：时间戳 + 随机数
  // 使用更高精度的随机数范围提高唯一性
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 11)
  const counter = (globalThis.__idCounter = (globalThis.__idCounter || 0) + 1)
  
  return `${timestamp}-${randomPart}-${counter.toString(36)}`
}

/**
 * 生成组件 ID（用于页面组件）
 * @param {string} prefix 组件前缀，如 'el-button'
 * @returns {string} 组件唯一标识
 */
export function generateComponentId(prefix = 'comp') {
  const id = generateId()
  return `${prefix}_${id}`
}

/**
 * 生成 emKey（组件标识符，用于代码生成）
 * @param {string} baseName 基础名称
 * @returns {string} emKey
 */
export function generateEmKey(baseName = 'component') {
  const id = generateId().split('-')[0] // 取第一段
  return `${baseName}${id}`
}
