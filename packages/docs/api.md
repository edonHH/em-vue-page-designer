# API 文档

本文档详细描述 `EmPageDesigner` 组件的 Props、数据交互和导出模块。

## Props

| 属性名 | 类型 | 默认值 | 必填 | 说明 |
|--------|------|--------|------|------|
| pageJsonConfig | Object | `{ template: [], script: {}, style: {} }` | 是 | 页面设计数据，包含组件树、脚本和样式配置 |
| sidebarConfig | Array | `[]` | 否 | 侧边栏组件库配置 |
| componentAttributeConfig | Object | `{}` | 是 | 组件属性配置表 |
| canvasComponentMap | Object | `{}` | 否 | 画布组件映射表 |
| propertyPanelComponentMap | Object | `{}` | 否 | 属性面板组件映射表 |
| codegenTemplates | Object | `{}` | 否 | 代码生成模板（已内置默认模板） |
| commonStyleOptions | Array | - | 否 | 公共样式选项配置 |
| previewComponentMap | Object | `{}` | 否 | 预览组件映射表 |

详细的类型定义请参考各配置项的专门文档：

- [pageJsonConfig](/props/pageJsonConfig)
- [sidebarConfig](/props/sidebarConfig)
- [componentAttributeConfig](/props/componentAttributeConfig)
- [canvasComponentMap](/props/canvasComponentMap)
- [propertyPanelComponentMap](/props/propertyPanelComponentMap)
- [codegenTemplates](/props/codegenTemplates)
- [commonStyleOptions](/props/commonStyleOptions)
- [previewComponentMap](/props/previewComponentMap)

## 数据交互

### 响应式数据绑定

`EmPageDesigner` 组件**不通过标准的 Vue 事件（$emit）向外抛出交互事件**。组件与外部的交互完全通过**响应式 Props**（尤其是 `pageJsonConfig`）来实现。

由于 `pageJsonConfig` 是一个响应式对象，当用户在设计器中进行拖拽、配置属性等操作时，传入的对象会被自动更新：

```javascript
const pageJsonConfig = ref({ template: [], script: {}, style: {} })

function handleSave() {
  const dataToSave = JSON.stringify(pageJsonConfig.value)
  // 发送给后端或存储到本地...
}
```

### 外部控制

组件内部状态主要由传入的配置决定。目前没有公开暴露的方法（Exposed Methods）来供外部调用。所有的控制逻辑应通过修改配置数据来实现。

## 导出模块

### 组件

```javascript
import { EmPageDesigner } from 'em-vue-page-designer'
```

### 代码生成函数

```javascript
import { emGenerateVueCode, EM_DEFAULT_TEMPLATES } from 'em-vue-page-designer'

// 生成 Vue 代码（使用内置模板）
const code = emGenerateVueCode({
  pageJsonConfig: pageJsonConfig.value
})

// 使用自定义模板覆盖内置模板
const code = emGenerateVueCode({
  pageJsonConfig: pageJsonConfig.value,
  templates: {
    'canvasVueComponent.njk': customTemplate
  }
})
```

### Composables

```javascript
import {
  emUsePageDesigner,
  emUseComponentRegistry,
  emUseDesignDragDrop,
  emUseDesignCanvasDroppable,
  emUseComponentClone,
  emUseDragGhost
} from 'em-vue-page-designer'
```

#### emUsePageDesigner

获取设计器上下文状态：

```javascript
const {
  selectedComponent,         // 当前选中的组件
  pageJsonConfig,            // 页面配置
  rootConfig,                // 根配置（与 pageJsonConfig 相同）
  validationErrors,          // 校验错误
  componentAttributeConfig,  // 组件属性配置
  canvasComponentMap,        // 画布组件映射
  propertyPanelComponentMap, // 属性面板组件映射
  codegenTemplates,          // 代码生成模板
  previewComponentMap,       // 预览组件映射
  commonStyleOptions,        // 公共样式选项
  openSlotEditor,            // 打开插槽编辑器
  closeSlotEditor,           // 关闭插槽编辑器
  currentEditingSlot,        // 当前编辑的插槽
  designCanvasItemComponent  // DesignCanvasItem 组件
} = emUsePageDesigner()
```

#### emUseComponentRegistry

管理组件 DOM 注册：

```javascript
const { registerComponent, unregisterComponent, getComponentEl } = emUseComponentRegistry()

// 注册组件
registerComponent(id, element, instanceId)

// 注销组件
unregisterComponent(id, element, instanceId)

// 获取组件 DOM 元素
const el = getComponentEl(id)
```

#### emUseDesignCanvasDroppable

为容器启用拖放功能：

```javascript
const { containerRef } = emUseDesignCanvasDroppable(containerRef, children, {
  slotConfig: computed(() => props.currentComponent.slots?.[0]),
  parentComponent: computed(() => props.currentComponent)
})
```

#### emUseDesignDragDrop

处理组件拖拽逻辑。

#### emUseComponentClone

处理组件克隆逻辑。

#### emUseDragGhost

处理拖拽时的幽灵元素。
