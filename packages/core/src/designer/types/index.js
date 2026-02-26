/**
 * @fileoverview 页面设计器核心类型定义
 * 使用 JSDoc 语法定义类型，提供 IDE 智能提示支持
 */

/**
 * 组件属性设置类型
 * @typedef {'static' | 'new' | 'reference'} ValueType
 */

/**
 * 组件属性设置对象
 * @typedef {Object} AttributeSetting
 * @property {ValueType} type - 值类型
 * @property {boolean} [isModelValue] - 是否双向绑定
 * @property {string} [referenceVar] - 引用的变量名
 */

/**
 * 组件属性配置项
 * @typedef {Object} AttributeConfig
 * @property {string} title - 属性显示名称
 * @property {string} [settingType] - 编辑器组件类型
 * @property {Object} [attributes] - 编辑器组件属性
 * @property {*} [defaultValue] - 默认值
 * @property {AttributeSetting} [attributeSettings] - 属性设置配置
 * @property {Array} [rules] - 校验规则
 */

/**
 * 插槽参数定义
 * @typedef {Object} SlotParam
 * @property {string} name - 参数名
 * @property {string} [title] - 参数显示名称
 * @property {string} [type] - 参数类型
 * @property {Object} [ref] - 动态引用配置
 * @property {SlotParam[]} [children] - 子参数
 */

/**
 * 插槽配置
 * @typedef {Object} SlotConfig
 * @property {string} name - 插槽名称
 * @property {string} [title] - 插槽显示名称
 * @property {string[]} [canDrag] - 允许拖入的组件类型
 * @property {SlotParam[]} [params] - 作用域参数
 */

/**
 * 事件配置
 * @typedef {Object} EventConfig
 * @property {string} name - 事件名称
 * @property {string} [title] - 事件显示名称
 * @property {string} [description] - 事件描述
 * @property {string[]} [params] - 事件参数列表
 */

/**
 * 指令配置
 * @typedef {Object} DirectiveConfig
 * @property {string} name - 指令名称
 * @property {string} [title] - 指令显示名称
 * @property {string} [description] - 指令描述
 * @property {string} [expression] - 默认表达式
 */

/**
 * 组件配置
 * @typedef {Object} ComponentConfig
 * @property {Object<string, AttributeConfig>} [attributes] - 属性配置
 * @property {Object<string, AttributeConfig>} [important] - 重要属性配置
 * @property {SlotConfig[]} [slots] - 插槽配置
 * @property {EventConfig[]} [events] - 事件配置
 * @property {DirectiveConfig[]} [directives] - 指令配置
 * @property {boolean} [hideStyleConfig] - 是否隐藏样式配置
 */

/**
 * 页面组件对象
 * @typedef {Object} PageComponent
 * @property {string} id - 组件唯一标识
 * @property {string} emKey - 组件标识符（用于代码生成）
 * @property {string} emTitle - 组件显示名称
 * @property {string} canvasComponent - 画布组件名
 * @property {string} vueComponent - 生成的 Vue 组件名
 * @property {string} panelComponent - 属性面板组件名
 * @property {string} [libraryName] - 组件库名称
 * @property {Object<string, *>} [attributes] - 组件属性值
 * @property {Object<string, AttributeSetting>} [attributeSettings] - 属性设置
 * @property {Object<string, EventConfig>} [events] - 事件配置
 * @property {Object<string, DirectiveConfig>} [directives] - 指令配置
 * @property {Array<SlotConfig|PageComponent>} [slots] - 插槽配置
 * @property {PageComponent[]} [children] - 子组件
 * @property {Object} [important] - 重要属性值
 * @property {Object} [styles] - 样式配置
 * @property {string[]} [parentLimit] - 父组件限制
 * @property {boolean} [noTag] - 是否不生成标签
 * @property {boolean} [hideStyleConfig] - 是否隐藏样式配置
 */

/**
 * 脚本方法定义
 * @typedef {Object} MethodDefinition
 * @property {string} functionName - 函数名
 * @property {string[]} params - 参数列表
 * @property {string} [description] - 方法描述
 * @property {string} content - 方法体
 */

/**
 * 页面配置对象
 * @typedef {Object} PageJsonConfig
 * @property {PageComponent[]} template - 组件树
 * @property {Object} [script] - 脚本配置
 * @property {Object<string, *>} [script.data] - 响应式数据
 * @property {Object<string, MethodDefinition>} [script.methods] - 方法定义
 * @property {Object} [style] - 样式配置
 */

/**
 * 组件库配置项
 * @typedef {Object} LibraryItem
 * @property {string} emTitle - 组件显示名称
 * @property {string} canvasComponent - 画布组件名
 * @property {string} vueComponent - Vue 组件名
 * @property {string} panelComponent - 属性面板组件名
 * @property {string} [libraryName] - 组件库名称
 * @property {Object<string, *>} [attributes] - 默认属性
 * @property {SlotConfig[]} [slots] - 插槽配置
 * @property {EventConfig[]} [events] - 事件配置
 * @property {string[]} [parentLimit] - 父组件限制
 */

/**
 * 侧边栏配置
 * @typedef {Object} SidebarConfig
 * @property {string} name - 分类名称
 * @property {string} title - 分类标题
 * @property {Object} [icon] - 图标组件
 * @property {Object<string, LibraryItem[]>} data - 组件分组数据
 */

export default {}
