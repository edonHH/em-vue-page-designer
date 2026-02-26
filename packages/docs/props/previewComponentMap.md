# previewComponentMap

`previewComponentMap` 用于注册在预览模式下渲染的自定义组件。当组件在预览时需要与设计态不同的渲染方式时，可以通过此映射表注册自定义的预览组件。

## 类型定义

```typescript
type PreviewComponentMap = Record<string, Component>;
```

## 使用场景

预览组件映射表主要用于以下场景：

1. **图标组件** - 设计时显示占位图标，预览时显示实际图标
2. **异步加载组件** - 设计时使用简化版本，预览时加载完整组件
3. **数据绑定组件** - 设计时显示占位数据，预览时绑定真实数据源

## 示例代码

```javascript
import { EmIcon } from '@em-designer/element-plus-adapter'

const previewComponentMap = {
  EmIcon
}
```

## 与 canvasComponentMap 的区别

| 映射表 | 用途 | 渲染时机 |
|--------|------|----------|
| canvasComponentMap | 设计态组件 | 在设计器画布中编辑时 |
| previewComponentMap | 预览态组件 | 在预览模式下查看时 |

大多数情况下，组件在设计和预览时使用相同的渲染方式，因此 `previewComponentMap` 可以为空或只包含少数需要特殊处理的组件。

## 工作原理

当组件配置中的 `canvasComponent` 在 `previewComponentMap` 中找到对应映射时，预览模式会使用映射的组件进行渲染；否则使用 `canvasComponentMap` 中的组件或原始组件名。

```javascript
const getPreviewComponent = (element) => {
  if (previewComponentMap[element.canvasComponent]) {
    return previewComponentMap[element.canvasComponent]
  }
  if (canvasComponentMap[element.canvasComponent]) {
    return canvasComponentMap[element.canvasComponent]
  }
  return element.canvasComponent
}
```
