# 快速开始

本文档将指导你如何在 Vue 3 项目中安装并集成 `em-vue-page-designer`。

## 环境要求

- **Node.js**: >= 18.0.0
- **Vue**: >= 3.4.0
- **Element Plus**: >= 2.9.0

## 获取源码与依赖

1. 自行拉取本仓库源码（例如通过 Git）。
2. 在仓库根目录安装依赖：

```bash
npm install
```

3. 如需运行示例或文档：
   - Playground：`npm run play`
   - 文档站点：`npm run docs:dev`

## 基础用法

### 1. 引入组件

```vue
<template>
  <div class="designer-container">
    <EmPageDesigner 
      ref="designerRef"
      :pageJsonConfig="pageJsonConfig" 
      :sidebarConfig="sidebarConfig"
      :componentAttributeConfig="componentAttributeConfig" 
      :canvasComponentMap="canvasComponentMap" 
      :propertyPanelComponentMap="propertyPanelComponentMap"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { EmPageDesigner } from 'em-vue-page-designer'
import { Box } from '@element-plus/icons-vue'

const designerRef = ref(null)

const sidebarConfig = ref([
  {
    name: 'library',
    title: '组件',
    icon: Box,
    data: {
      "基础组件": [
        {
          "emTitle": "输入框",
          "canvasComponent": "el-input",
          "vueComponent": "el-input",
          "panelComponent": "el-input",
          "libraryName": "el-input",
          "emKey": "elInput",
          "attributes": { "placeholder": "请输入" }
        }
      ]
    }
  }
])

const componentAttributeConfig = ref({
  "el-input": {
    "attributes": {
      "placeholder": {
        "title": "占位符",
        "settingType": "el-input"
      }
    }
  }
})

const pageJsonConfig = ref({
  template: [],
  script: { data: {}, methods: {} },
  style: {}
})

const canvasComponentMap = {}
const propertyPanelComponentMap = {}
</script>

<style scoped>
.designer-container {
  height: 100vh;
  width: 100%;
}
</style>
```

### 2. 核心配置说明

要让设计器正常工作，你需要重点关注以下配置：

| 配置项 | 说明 |
|--------|------|
| `sidebarConfig` | 决定左侧面板显示哪些组件供用户拖拽 |
| `componentAttributeConfig` | 决定选中组件时右侧面板显示哪些属性编辑器 |
| `pageJsonConfig` | 设计器的输出结果，也是回显时的输入数据 |

详细的配置格式请参考 [核心配置](/props/pageJsonConfig) 章节。

## 使用 Element Plus 适配器

项目提供了 `@em-designer/element-plus-adapter` 适配器包，包含预设的组件库配置：

```vue
<template>
  <div class="designer-container">
    <EmPageDesigner 
      :pageJsonConfig="pageJsonConfig" 
      :sidebarConfig="sidebarConfig"
      :componentAttributeConfig="componentAttributeConfig" 
      :canvasComponentMap="canvasComponentMap" 
      :propertyPanelComponentMap="propertyPanelComponentMap"
      :commonStyleOptions="commonStyleOptions"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { EmPageDesigner } from 'em-vue-page-designer'
import {
  basicLibrary, formLibrary, dataLibrary, othersLibrary,
  navigationLibrary, feedbackLibrary, htmlLibrary,
  basicAttribute, formAttribute, dataAttribute, othersAttribute,
  navigationAttribute, feedbackAttribute,
  EmPageElTable, EmPageElTableColumn, EmPageText, EmIcon,
  EmPageElDescriptions, EmPageElDescriptionsItem,
  EmPageElCarousel, EmPageElCarouselItem,
  EmPageElTimeline, EmPageElTimelineItem, EmPageElDialog,
  EmTableColumnsPanel, EmObjectFormPanel, EmObjectEditor,
  EmArrayEditor, EmRulesEditor, EmIconSelector
} from '@em-designer/element-plus-adapter'
import { Box, Platform } from '@element-plus/icons-vue'

const sidebarConfig = ref([
  {
    name: 'library',
    title: '组件',
    icon: Box,
    data: {
      "基础组件": basicLibrary,
      "表单组件": formLibrary,
      "数据组件": dataLibrary,
      "导航组件": navigationLibrary,
      "反馈组件": feedbackLibrary,
      "其他组件": othersLibrary
    }
  },
  {
    name: 'html',
    title: 'HTML',
    icon: Platform,
    data: {
      "HTML组件": htmlLibrary
    }
  }
])

const componentAttributeConfig = ref({
  ...basicAttribute,
  ...formAttribute,
  ...dataAttribute,
  ...othersAttribute,
  ...navigationAttribute,
  ...feedbackAttribute
})

const canvasComponentMap = {
  EmPageElTable,
  EmPageElTableColumn,
  EmPageText,
  EmIcon,
  EmPageElDescriptions,
  EmPageElDescriptionsItem,
  EmPageElCarousel,
  EmPageElCarouselItem,
  EmPageElTimeline,
  EmPageElTimelineItem,
  EmPageElDialog
}

const propertyPanelComponentMap = {
  EmTableColumnsPanel,
  EmObjectFormPanel,
  EmObjectEditor,
  EmArrayEditor,
  EmRulesEditor,
  EmIconSelector
}

const commonStyleOptions = [
  { label: '宽度', value: 'width', defaultValue: '100%' },
  { label: '高度', value: 'height', defaultValue: '32px' },
  { label: '背景色', value: 'background-color', defaultValue: '#ffffff' },
  { label: '字体颜色', value: 'color', defaultValue: '#333333' },
  { label: '字体大小', value: 'font-size', defaultValue: '14px' },
  { label: '圆角', value: 'border-radius', defaultValue: '4px' },
  { label: '内边距', value: 'padding', defaultValue: '8px' },
  { label: '外边距', value: 'margin', defaultValue: '0' }
]

const pageJsonConfig = ref({
  template: [],
  script: { data: {} },
  style: {}
})
</script>

<style scoped>
.designer-container {
  height: 100vh;
  width: 100%;
}
</style>
```

## 代码生成

设计器内置了代码生成模板，可以生成标准的 Vue 单文件组件代码：

```javascript
import { emGenerateVueCode } from 'em-vue-page-designer'

const code = emGenerateVueCode({
  pageJsonConfig: pageJsonConfig.value
})

console.log(code)
```

## 数据持久化

`pageJsonConfig` 是响应式对象，设计器的所有操作都会实时更新它。你可以随时获取数据进行持久化：

```javascript
function handleSave() {
  const dataToSave = JSON.stringify(pageJsonConfig.value)
  localStorage.setItem('pageDesign', dataToSave)
}

function handleLoad() {
  const saved = localStorage.getItem('pageDesign')
  if (saved) {
    pageJsonConfig.value = JSON.parse(saved)
  }
}
```
