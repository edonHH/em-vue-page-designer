# propertyPanelComponentMap

`propertyPanelComponentMap` 用于注册在右侧属性面板中使用的自定义编辑器组件。

## 类型定义

```typescript
type PropertyPanelComponentMap = Record<string, Component>;
```

### 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [key: string] | Component | 否 | - | 键为组件注册名，值为 Vue 组件对象 | `"EmRulesEditor": EmRulesEditor` |

## 示例代码

```javascript
import EmRulesEditor from "./designPanelComponents/EmRulesEditor.vue";
import EmTableColumnsPanel from "./designPanelComponents/EmTableColumnsPanel.vue";

const propertyPanelComponentMap = {
  "EmRulesEditor": EmRulesEditor, // 注册规则编辑器
  "EmTableColumnsPanel": EmTableColumnsPanel // 注册列配置面板
};
```

## 自定义编辑器开发规范

自定义编辑器组件通常需要接收以下 props：

| 名称 | 类型 | 是否必填 | 说明 |
| :--- | :--- | :--- | :--- |
| modelValue | any | 是 | 当前属性的值（支持 `v-model`） |
| config | AttributeSetting | 否 | 该属性的配置信息（即 `componentAttributeConfig` 中定义的 `attributes`） |

### 示例组件实现

```vue
<template>
  <el-input v-model="internalValue" @change="handleChange" />
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps(['modelValue', 'config']);
const emit = defineEmits(['update:modelValue']);

const internalValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});
</script>
```
