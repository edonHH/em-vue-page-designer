# canvasComponentMap

`canvasComponentMap` 用于注册在设计器画布中渲染的自定义组件。当组件需要特殊的设计态外观时，可以通过此映射表注册自定义的设计态组件。

## 类型定义

```typescript
type CanvasComponentMap = Record<string, Component>;
```

## 使用场景

大多数情况下，组件可以直接使用原始组件名（如 `el-input`）在画布中渲染。但在以下场景需要注册自定义设计态组件：

1. **容器类组件** - 如表格、描述列表等需要支持子组件拖入
2. **特殊交互组件** - 如对话框、走马灯等需要特殊的设计态展示
3. **复合组件** - 需要在设计时显示特殊外观的组件

## 示例代码

```javascript
import {
  EmPageElTable,
  EmPageElTableColumn,
  EmPageElDescriptions,
  EmPageElDescriptionsItem,
  EmPageElCarousel,
  EmPageElCarouselItem,
  EmPageElTimeline,
  EmPageElTimelineItem,
  EmPageElDialog,
  EmPageText,
  EmIcon
} from '@em-designer/element-plus-adapter'

const canvasComponentMap = {
  EmPageElTable,
  EmPageElTableColumn,
  EmPageElDescriptions,
  EmPageElDescriptionsItem,
  EmPageElCarousel,
  EmPageElCarouselItem,
  EmPageElTimeline,
  EmPageElTimelineItem,
  EmPageElDialog,
  EmPageText,
  EmIcon
}
```

## 设计态组件规范

自定义设计态组件需要遵循以下规范：

### Props

| 属性名 | 类型 | 说明 |
|--------|------|------|
| currentComponent | Object | 当前组件的配置对象 |

### 基本结构

```vue
<template>
  <div class="custom-design-component" ref="containerRef">
    <div class="component-header">{{ currentComponent.emTitle }}</div>
    <div class="component-body">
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
import { computed, ref } from 'vue'
import { emUsePageDesigner, emUseDesignCanvasDroppable } from 'em-vue-page-designer'

const props = defineProps({
  currentComponent: {
    type: Object,
    required: true
  }
})

const { designCanvasItemComponent } = emUsePageDesigner()
const DesignCanvasItem = designCanvasItemComponent

const children = computed(() => {
  return props.currentComponent.slots?.[0]?.children || []
})

const containerRef = ref(null)
emUseDesignCanvasDroppable(containerRef, children, {
  slotConfig: computed(() => props.currentComponent.slots?.[0]),
  parentComponent: computed(() => props.currentComponent)
})
</script>
```

## Element Plus 适配器提供的设计态组件

| 组件名 | 说明 |
|--------|------|
| EmPageElTable | 表格组件，支持拖入表格列 |
| EmPageElTableColumn | 表格列组件 |
| EmPageElDescriptions | 描述列表组件 |
| EmPageElDescriptionsItem | 描述列表项组件 |
| EmPageElCarousel | 走马灯组件 |
| EmPageElCarouselItem | 走马灯项组件 |
| EmPageElTimeline | 时间线组件 |
| EmPageElTimelineItem | 时间线项组件 |
| EmPageElDialog | 对话框组件 |
| EmPageText | 纯文本组件 |
| EmIcon | 图标组件 |
