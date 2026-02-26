/**
 * @fileoverview 设计器常量定义
 * 包含面板名称、值类型等常量枚举
 */

export { 
  VALUE_TYPE, 
  EVENT_TYPE, 
  COLLAPSE_NAMES, 
  DEFAULT_ACTIVE_NAMES 
} from '../designer/constants'

/**
 * 组件默认配置
 */
export const DEFAULT_COMPONENT_CONFIG = {
  /** 默认属性设置类型 */
  DEFAULT_ATTRIBUTE_TYPE: 'static',
  /** 默认组件 ID 前缀 */
  ID_PREFIX: 'comp'
}

/**
 * 拖拽类型
 */
export const DRAG_TYPE = {
  /** 新建组件 */
  NEW: 'new',
  /** 移动组件 */
  MOVE: 'move'
}

/**
 * 视图模式
 */
export const VIEW_MODE = {
  DESIGN: 'design',
  JSON: 'json',
  CODE: 'code',
  PREVIEW: 'preview'
}
