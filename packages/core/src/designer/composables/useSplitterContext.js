import { ref, reactive, provide } from 'vue'

/**
 * 创建 Mock Splitter Context
 * 用于防止画布内的 el-splitter-panel 报错
 * @returns {Object} Mock Context 对象
 */
export function createMockSplitterContext() {
  return reactive({
    panels: ref([]),
    layout: ref('horizontal'),
    lazy: ref(false),
    containerSize: ref(1000),
    pxSizes: ref([]),
    registerPanel: () => {},
    unregisterPanel: () => {},
    onCollapse: () => {},
    onMoveEnd: () => {},
    onMoveStart: () => {},
    onMoving: () => {}
  })
}

/**
 * 提供 Mock Splitter Context
 * 阻断外部 el-splitter 的 Context 传递
 * 
 * 注意：由于 Element Plus 内部使用特定的 Symbol key，
 * 我们需要动态导入 Element Plus 的 key 来确保兼容性
 */
export async function provideMockSplitterContext() {
  try {
    // 动态导入 Element Plus 内部的 splitter context key
    // 这是 Element Plus 公开 API 的一个变通方案
    const { splitterRootContextKey } = await import(
      /* webpackChunkName: "element-plus-splitter" */
      'element-plus/es/components/splitter/src/type.mjs'
    )
    const mockContext = createMockSplitterContext()
    provide(splitterRootContextKey, mockContext)
    return mockContext
  } catch (e) {
    // 如果导入失败（如 Element Plus 版本不兼容），静默失败
    console.warn('[useSplitterContext] Failed to provide mock splitter context:', e)
    return null
  }
}

/**
 * 同步版本：提供 Mock Splitter Context
 * 用于需要在 setup 阶段同步调用的场景
 * @param {Object} splitterRootContextKey - Element Plus 的 splitter context key
 */
export function provideMockSplitterContextSync(splitterRootContextKey) {
  const mockContext = createMockSplitterContext()
  provide(splitterRootContextKey, mockContext)
  return mockContext
}
