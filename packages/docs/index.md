# em-vue-page-designer

一个基于 Vue 3 的可视化页面设计器，支持拖拽式页面搭建，生成标准 Vue 单文件组件代码。

## 核心特性

- **🎯 组件库无绑定** - 支持基于任意开源组件库生成标准 Vue 单文件，完全解除组件库依赖限制
- **🤖 AI 友好设计** - 生成的代码格式与手写代码完全一致，可被各类 AI 编程工具直接识别和修改
- **📚 零学习成本** - 无需掌握额外的语法规则，只需了解基本的集成方法即可上手使用
- **🌟 应用场景广泛** - 适用于产品设计、表单设计、基础 Vue 组件开发等多种场景

## 环境要求

- Node.js >= 18.0.0
- Vue >= 3.4.0
- Element Plus >= 2.9.0

## 获取源码与本地运行

1. 自行拉取本仓库源码（例如通过 Git）。
2. 在仓库根目录安装依赖：

```bash
npm install
```

3. 运行示例 Playground：

```bash
npm run play
```

4. 启动文档站点（可选）：

```bash
npm run docs:dev
```

## 简单示例

```vue
<template>
  <div class="designer-container">
    <EmPageDesigner 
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

const pageJsonConfig = ref({ template: [], script: {}, style: {} })
const sidebarConfig = ref([])
const componentAttributeConfig = ref({})
const canvasComponentMap = {}
const propertyPanelComponentMap = {}
</script>
```

## 界面预览

![设计器界面](img/image.png)

## 下一步

- [快速开始](/guide) - 了解如何完整配置设计器
- [API 文档](/api) - 查看详细的 API 说明
- [Element Plus 适配器](/components) - 使用预设的组件配置
