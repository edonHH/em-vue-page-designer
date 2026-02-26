# sidebarConfig

`sidebarConfig` 定义了左侧侧边栏的配置，包括多个选项卡（Tab）及其对应的组件库内容。

## 类型定义

```typescript
type SidebarConfig = SidebarItem[];

interface SidebarItem {
  name: string; // 唯一标识符
  title: string; // 显示标题
  icon: any; // 图标组件 (Vue Component)
  data: ComponentLibraryConfig; // 组件库数据
}

type ComponentLibraryConfig = Record<string, ComponentDefinition[]>;
```

### SidebarItem 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | - | 侧边栏选项卡的唯一标识 | "library" |
| title | string | 是 | - | 侧边栏选项卡的显示标题 | "组件" |
| icon | Component | 是 | - | 侧边栏选项卡的图标 | `<Box />` |
| data | ComponentLibraryConfig | 是 | - | 该选项卡下的组件库数据 | 见下文 `ComponentLibraryConfig` |

### ComponentLibraryConfig 说明

`ComponentLibraryConfig` 定义了该选项卡内可用的组件列表，按照分类分组显示。

```typescript
type ComponentLibraryConfig = Record<string, ComponentDefinition[]>;
```

### ComponentDefinition 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| emTitle | string | 是 | - | 在左侧面板显示的标题 | "输入框" |
| libraryName | string | 是 | - | 组件库中的唯一名称，用于标识组件 | "el-input" |
| canvasComponent | string | 是 | - | 拖入画布时渲染的 Vue 组件名 | "el-input" |
| vueComponent | string | 是 | - | 生成代码时的标签名 (如 el-input) | "el-input" |
| panelComponent | string | 否 | - | 属性面板对应的组件名，用于查找属性配置 | "el-input" |
| emKey | string | 是 | - | 生成唯一 ID 的前缀 (如 elInput -> elInput_1) | "elInput" |
| interactiveOverlay | boolean | 否 | false | 是否启用交互层，用于弹出类组件在设计模式下阻止弹出行为 | true |
| attributes | Record<string, any> | 是 | {} | 组件的默认属性值集合 |见下表 `attributes` |
| attributeSettings | Record<string, AttributeSetting> | 否 | - | 覆盖全局的属性配置 (如设置属性值类型) | 见下表 `attributeSettings` |
| slots | SlotDefinition[] | 否 | [] | 默认插槽配置 | 见下表 `slots` |
| important | Record<string, any> | 否 | - | 内部使用的重要元数据 (如绑定信息) | 见下表 `important` |

### attributes 属性说明

`attributes` 是一个键值对对象，键为属性名，值为属性的默认值。具体属性取决于组件本身。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [key: string] | any | 否 | - | 组件的具体属性及其默认值 | `"placeholder": "请输入内容"` |

### attributeSettings 属性说明 (AttributeSetting)

`attributeSettings` 用于定义属性的高级配置，例如值的类型（静态、变量引用等）。键为属性名，值为配置对象。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| type | string | 是 | 'static' | 值类型，可选值：`static` (静态值), `new` (新建变量), `reference` (引用变量) | "static" |
| isModelValue | boolean | 否 | false | 是否为双向绑定属性 (v-model) | true |

### slots 属性说明 (SlotDefinition)

`slots` 数组定义了组件的默认插槽结构。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | - | 插槽名称 | "default" |
| title | string | 否 | - | 插槽在界面上显示的标题 | "默认插槽" |
| children | ComponentDefinition[] | 否 | [] | 插槽内默认包含的子组件列表 | [] |

### important 属性说明

`important` 存储组件的一些特殊元数据，主要用于设计器的内部逻辑处理。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| noTag | boolean | 否 | false | 标记该组件是否不渲染外层标签 | true |

## 示例数据

```javascript
[
  {
    name: 'library',
    title: '组件',
    icon: Box, // Vue Component
    data: {
      "基础组件": [
        {
          "emTitle": "输入框",
          "libraryName": "el-input",
          "canvasComponent": "el-input",
          "vueComponent": "el-input",
          "emKey": "elInput",
          "attributes": {
            "placeholder": "请输入内容",
            "clearable": true
          }
        },
        {
          "emTitle": "按钮",
          "libraryName": "el-button",
          "canvasComponent": "el-button",
          "vueComponent": "el-button",
          "emKey": "elButton",
          "attributes": {
            "type": "primary"
          }
        }
      ],
      "布局组件": [
        {
          "emTitle": "行 Row",
          "libraryName": "el-row",
          "canvasComponent": "el-row",
          "vueComponent": "el-row",
          "emKey": "elRow",
          "slots": [
            {
              "name": "default",
              "title": "默认插槽",
              "children": []
            }
          ]
        }
      ]
    }
  },
  {
    name: 'html',
    title: 'HTML',
    icon: Platform,
    data: {
      "HTML组件": [
          // ...
      ]
    }
  }
]
```

## interactiveOverlay 使用说明

当组件具有弹出交互行为（如日期选择器、下拉选择器）时，在设计模式下这些弹出行为会干扰组件的选中操作。设置 `interactiveOverlay: true` 后，设计器会在组件上方覆盖一个透明层，阻止弹出行为，确保组件可以正常被选中。

```javascript
{
  "emTitle": "日期选择器",
  "libraryName": "el-date-picker",
  "canvasComponent": "el-date-picker",
  "vueComponent": "el-date-picker",
  "emKey": "elDatePicker",
  "interactiveOverlay": true,
  "attributes": {
    "placeholder": "选择日期"
  }
}
```
