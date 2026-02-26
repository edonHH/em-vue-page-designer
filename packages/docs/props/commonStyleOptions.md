# commonStyleOptions

`commonStyleOptions` 定义了所有组件通用的样式配置项。这些配置项会显示在属性面板的“样式”标签页中（如果有）。

## 类型定义

```typescript
type CommonStyleOptions = StyleOption[];
```

### StyleOption 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| label | string | 是 | - | 在属性面板中显示的名称 | "宽度" |
| value | string | 是 | - | 对应的 CSS 属性名 | "width" |
| defaultValue | string | 否 | - | 该样式属性的默认值 | "100%" |

## 示例数据

```javascript
const commonStyleOptions = [
  { label: '宽度', value: 'width', defaultValue: '100%' },
  { label: '高度', value: 'height', defaultValue: '32px' },
  { label: '背景色', value: 'background-color', defaultValue: '#ffffff' },
  { label: '字体颜色', value: 'color', defaultValue: '#333333' },
  { label: '字体大小', value: 'font-size', defaultValue: '14px' },
  { label: '圆角', value: 'border-radius', defaultValue: '4px' },
  { label: '内边距', value: 'padding', defaultValue: '8px' },
  { label: '外边距', value: 'margin', defaultValue: '0' }
];
```

## 使用说明

这些样式属性会被应用到组件的根元素或特定的样式容器上。在属性面板中，用户可以选择添加这些样式，并为其设置具体的值。
