# 组件使用文档

本文档介绍 `em-vue-page-designer` 提供的核心组件以及 Element Plus 适配器中的设计态组件和属性编辑器组件。

## 核心组件

### EmPageDesigner

主设计器组件，包含完整的页面设计功能。

```vue
<template>
  <EmPageDesigner 
    :pageJsonConfig="pageJsonConfig" 
    :sidebarConfig="sidebarConfig"
    :componentAttributeConfig="componentAttributeConfig" 
    :canvasComponentMap="canvasComponentMap" 
    :propertyPanelComponentMap="propertyPanelComponentMap"
  />
</template>
```

### EmDesignCanvasItem

设计画布中的单个组件渲染器，用于递归渲染组件树。通常由 `DesignCanvasItems` 内部使用，不需要直接使用。

## 设计态组件（Element Plus 适配器）

设计态组件用于在设计器画布中渲染组件的特殊外观。以下组件位于 `@em-designer/element-plus-adapter` 包中。

### EmPageElTable

表格组件的设计态封装，支持拖拽放置表格列。

**Props:**

| 属性 | 类型 | 说明 |
|------|------|------|
| currentComponent | Object | 当前组件配置对象 |

**使用示例:**

```javascript
import { EmPageElTable } from '@em-designer/element-plus-adapter'

const canvasComponentMap = {
  'EmPageElTable': EmPageElTable
}
```

### EmPageElTableColumn

表格列组件的设计态封装。

### EmPageElDescriptions

描述列表组件的设计态封装。

### EmPageElDescriptionsItem

描述列表项组件的设计态封装。

### EmPageElCarousel

走马灯组件的设计态封装。

### EmPageElCarouselItem

走马灯项组件的设计态封装。

### EmPageElTimeline

时间线组件的设计态封装。

### EmPageElTimelineItem

时间线项组件的设计态封装。

### EmPageElDialog

对话框组件的设计态封装。

### EmPageText

纯文本组件，用于渲染静态文本内容。

### EmIcon

图标组件的设计态封装。

## 属性编辑器组件

属性编辑器组件用于在属性面板中编辑不同类型的属性值。

### EmObjectEditor

对象属性编辑器，支持键值对编辑。

**Props:**

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | Object/String | `{}` | 绑定的对象值 |
| config | Array | `[]` | 属性配置 Schema |
| buttonLabel | String | `'设置对象'` | 按钮显示文本 |
| title | String | `'对象配置'` | 弹窗标题 |

**config Schema:**

```typescript
interface ConfigItem {
  key: string           // 属性名
  label?: string        // 显示名称
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'select' | 'color'
  default?: any         // 默认值
  options?: Array<{label: string, value: any}>  // select 类型的选项
  properties?: ConfigItem[]  // object 类型的子属性配置
  itemConfig?: ConfigItem[]  // array 类型的子项配置
  itemType?: 'object' | 'simple'  // array 子项类型
}
```

**使用示例:**

```vue
<template>
  <EmObjectEditor 
    v-model="formData" 
    :config="objectConfig"
    button-label="编辑表单配置"
  />
</template>

<script setup>
import { ref } from 'vue'
import { EmObjectEditor } from '@em-designer/element-plus-adapter'

const formData = ref({})

const objectConfig = [
  { key: 'labelWidth', label: '标签宽度', type: 'string', default: '100px' },
  { key: 'inline', label: '行内表单', type: 'boolean', default: false },
  { key: 'size', label: '尺寸', type: 'select', options: [
    { label: '大', value: 'large' },
    { label: '默认', value: 'default' },
    { label: '小', value: 'small' }
  ]}
]
</script>
```

### EmArrayEditor

数组属性编辑器，支持动态添加/删除数组项。

**Props:**

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | Array | `[]` | 绑定的数组值 |
| columnsDef | Array | `[]` | 列定义配置 |
| mode | 'simple' \| 'object' | 'simple' | 编辑模式 |
| buttonLabel | String | `'设置数组'` | 按钮显示文本 |

**使用示例:**

```vue
<template>
  <EmArrayEditor 
    v-model="tableColumns" 
    :columnsDef="columnConfig"
    mode="object"
  />
</template>

<script setup>
import { ref } from 'vue'
import { EmArrayEditor } from '@em-designer/element-plus-adapter'

const tableColumns = ref([])

const columnConfig = [
  { key: 'prop', label: '字段名', type: 'string' },
  { key: 'label', label: '显示名称', type: 'string' },
  { key: 'width', label: '宽度', type: 'string' }
]
</script>
```

### EmRulesEditor

表单校验规则编辑器，专门用于编辑 Element Plus 表单校验规则。

**Props:**

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | Array | `[]` | 校验规则数组 |

### EmIconSelector

图标选择器，用于选择 Element Plus 图标。

**Props:**

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | String | `''` | 选中的图标名称 |

### EmObjectFormPanel

对象表单面板，以表单形式编辑对象属性。

### EmTableColumnsPanel

表格列配置面板，专门用于配置表格列。

## 自定义设计态组件

你可以创建自定义的设计态组件来扩展设计器功能。

### 基本结构

```vue
<template>
  <div class="custom-design-component">
    <!-- 组件设计态外观 -->
    <div class="component-header">{{ currentComponent.emTitle }}</div>
    <div class="component-body">
      <!-- 使用 DesignCanvasItem 渲染子组件 -->
      <component
        :is="DesignCanvasItem"
        v-for="(child, index) in children"
        :key="child.id"
        :element="child"
        :index="index"
        :siblings="children"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { emUsePageDesigner, emUseDesignCanvasDroppable } from 'em-vue-page-designer'

const props = defineProps({
  currentComponent: {
    type: Object,
    required: true
  }
})

const { designCanvasItemComponent } = emUsePageDesigner()
const DesignCanvasItem = designCanvasItemComponent

// 获取子组件
const children = computed(() => {
  return props.currentComponent.slots?.[0]?.children || []
})

// 启用拖放功能
const containerRef = ref(null)
emUseDesignCanvasDroppable(containerRef, children, {
  slotConfig: computed(() => props.currentComponent.slots?.[0]),
  parentComponent: computed(() => props.currentComponent)
})
</script>
```

### 注册组件

```javascript
import CustomDesignComponent from './CustomDesignComponent.vue'

const canvasComponentMap = {
  'CustomComponent': CustomDesignComponent
}
```

## 自定义属性编辑器

你可以创建自定义属性编辑器来扩展属性面板功能。

### 基本结构

```vue
<template>
  <div class="custom-editor">
    <el-input v-model="localValue" @input="handleInput" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const localValue = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
  localValue.value = val
})

const handleInput = () => {
  emit('update:modelValue', localValue.value)
}
</script>
```

### 注册编辑器

```javascript
import CustomEditor from './CustomEditor.vue'

const propertyPanelComponentMap = {
  'custom-editor': CustomEditor
}

// 在 componentAttributeConfig 中使用
const componentAttributeConfig = {
  'el-input': {
    attributes: {
      'customAttr': {
        title: '自定义属性',
        settingType: 'custom-editor'  // 对应 propertyPanelComponentMap 的 key
      }
    }
  }
}
```
