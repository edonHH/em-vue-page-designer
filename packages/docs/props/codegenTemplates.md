# codegenTemplates

`codegenTemplates` 允许你自定义代码生成时使用的 Nunjucks 模板。通过覆盖默认模板，你可以控制生成的 Vue 代码结构。

## 类型定义

```typescript
interface CodegenTemplates {
  "canvasVueComponent.njk"?: string; // 主组件模板
  "componentDomMacros.njk"?: string; // 组件 DOM 生成宏
}
```

### 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| canvasVueComponent.njk | string | 否 | (内置模板) | 生成完整 Vue 组件的模板 (包含 template/script/style) | 见下方示例 |
| componentDomMacros.njk | string | 否 | (内置模板) | 递归生成组件 DOM 结构的宏定义 | 见下方示例 |

## 默认模板逻辑

如果不传递此参数，系统将使用内置的模板。内置模板通常生成标准的 Vue 3 Option API 或 Composition API 代码结构，包含 `<template>`, `<script>`, `<style>`。

## 示例代码

```javascript
import canvasTpl from "./templates/canvasVueComponent.njk?raw";
import domTpl from "./templates/componentDomMacros.njk?raw";

const codegenTemplates = {
  "canvasVueComponent.njk": canvasTpl,
  "componentDomMacros.njk": domTpl
};
```

### 模板变量

在模板中，你可以使用 Nunjucks 语法访问以下变量：

| 变量名 | 类型 | 说明 |
| :--- | :--- | :--- |
| pageJsonConfig | PageJsonConfig | 完整的页面配置对象 |
| formJsonConfig | PageJsonConfig | (为了兼容旧版) 同 pageJsonConfig |
| styleComponents | ComponentNode[] | 包含样式的组件列表 |
| script | ScriptConfig | 页面脚本配置 |
| style | StyleConfig | 页面样式配置 |

你可以在模板中使用这些数据动态生成代码。
