import nunjucks from 'nunjucks'

import defaultCanvasVueComponent from './templates/canvasVueComponent.njk?raw'
import defaultComponentDomMacros from './templates/componentDomMacros.njk?raw'

const DEFAULT_TEMPLATES = {
  'canvasVueComponent.njk': defaultCanvasVueComponent,
  'componentDomMacros.njk': defaultComponentDomMacros
}

export { DEFAULT_TEMPLATES }

/**
 * 自定义 Nunjucks 加载器，用于从内存对象中加载模板
 */
class StringLoader extends nunjucks.Loader {
  /**
   * 构造函数
   * @param {Object} templates 模板对象，键为模板名，值为模板内容
   */
  constructor(templates) {
    super()
    this.templates = templates
  }

  /**
   * 获取模板源代码
   * @param {string} name 模板名称
   * @returns {Object|null} 模板源代码对象或 null
   */
  getSource(name) {
    const src = this.templates[name]
    if (!src) return null
    return { src, path: name, noCache: true }
  }
}

/**
 * 创建 Nunjucks 环境并注册过滤器和全局函数
 * @param {Object} templates 模板对象
 * @returns {nunjucks.Environment} Nunjucks 环境实例
 */
function createEnv(templates) {
  const env = new nunjucks.Environment(new StringLoader(templates), { autoescape: false })
  
  // 首字母大写过滤器
  env.addFilter('capitalize', (s) => {
    const str = s == null ? '' : String(s)
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : str
  })
  
  // JSON 序列化过滤器
  env.addFilter('toJson', (v) => JSON.stringify(v))
  
  // 获取字段绑定值的全局函数
  env.addGlobal('getFieldModelValue', () => {
    return ''
  })
  return env
}

/**
 * 递归展平组件树，收集带有样式的组件
 * @param {Array} components 组件列表
 * @param {Array} result 结果数组
 * @returns {Array} 结果数组
 */
function flattenComponents(components, result = []) {
  if (!Array.isArray(components)) return result
  components.forEach((comp) => {
    // 如果有样式配置（且有属性），则收集
    if (
      comp.styles &&
      comp.styles.className &&
      comp.styles.properties &&
      Object.keys(comp.styles.properties).length > 0
    ) {
      result.push(comp)
    }
    // 递归查找插槽中的组件
    if (comp.slots) {
      comp.slots.forEach((slot) => {
        if (slot.children) {
          flattenComponents(slot.children, result)
        }
      })
    }
  })
  return result
}

/**
 * 将 Schema 数组转换为 Vue data 对象
 * @param {Array} schema Schema 数组
 * @returns {Object} 数据对象
 */
function schemaToData(schema) {
  if (!Array.isArray(schema)) return schema || {}
  
  const data = {}
  schema.forEach(item => {
    if (item.type === 'object' && item.children) {
      data[item.key] = schemaToData(item.children)
    } else {
      // 数组类型使用定义的 value (初始数据)
      data[item.key] = item.value !== undefined ? item.value : (item.type === 'array' ? [] : null)
    }
  })
  return data
}

/**
 * 生成 Vue 代码
 * @param {Object} payload 负载数据
 * @param {Array} payload.pageJsonConfig 页面配置
 * @param {Object} payload.templates 模板对象
 * @returns {string} 生成的 Vue 代码
 */
export function generateVueCode(payload) {
  const { pageJsonConfig, templates: customTemplates } = payload || {}
  
  const templates = {
    ...DEFAULT_TEMPLATES,
    ...(customTemplates || {})
  }
  
  const env = createEnv(templates)
  
  // Handle both Array (legacy) and Object (new) structure
  const template = Array.isArray(pageJsonConfig) ? pageJsonConfig : (pageJsonConfig && pageJsonConfig.template ? pageJsonConfig.template : [])
  let script = !Array.isArray(pageJsonConfig) && pageJsonConfig ? pageJsonConfig.script : {}
  const style = !Array.isArray(pageJsonConfig) && pageJsonConfig ? pageJsonConfig.style : {}
  
  // 处理 data 为 Schema 数组的情况
  if (script && Array.isArray(script.data)) {
    // 浅拷贝 script 以避免修改原始对象
    script = { ...script }
    script.data = schemaToData(script.data)
  }
  
  const styleComponents = flattenComponents(template)
  
  // Pass 'pageJsonConfig' as the template array to maintain compatibility with existing templates that iterate over it
  // 注意：模板中可能仍然使用 formJsonConfig 变量名，这里需要确认模板内容。
  // 为了安全起见，传递给模板的变量名还是保持 formJsonConfig，或者我们需要修改模板。
  return env.render('canvasVueComponent.njk', { formJsonConfig: template, pageJsonConfig: template, styleComponents, script, style })
}
