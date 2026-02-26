/**
 * 属性值设置类型枚举
 */
export const VALUE_TYPE = {
  STATIC: 'static',
  NEW: 'new',
  REFERENCE: 'reference'
}

/**
 * 事件处理类型
 */
export const EVENT_TYPE = {
  CUSTOM: 'custom',
  BUILTIN: 'builtin'
}

/**
 * 折叠面板名称
 */
export const COLLAPSE_NAMES = {
  BASIC: 'basic',
  IMPORTANT: 'important',
  PROPERTIES: 'properties',
  SLOTS: 'slots',
  EVENTS: 'events',
  DIRECTIVES: 'directives',
  STYLES: 'styles'
}

/**
 * 默认展开的折叠面板
 */
export const DEFAULT_ACTIVE_NAMES = [
  COLLAPSE_NAMES.BASIC,
  COLLAPSE_NAMES.IMPORTANT,
  COLLAPSE_NAMES.PROPERTIES,
  COLLAPSE_NAMES.SLOTS,
  COLLAPSE_NAMES.EVENTS,
  COLLAPSE_NAMES.DIRECTIVES,
  COLLAPSE_NAMES.STYLES
]
