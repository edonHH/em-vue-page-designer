# componentAttributeConfig

`componentAttributeConfig` 定义了当选中某个组件时，右侧属性面板应该显示哪些配置项。它决定了用户可以修改组件的哪些属性。

## 类型定义

```typescript
type ComponentAttributeConfig = Record<string, ComponentAttributeSettings>;
```

### ComponentAttributeSettings 属性说明

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| attributes | Record<string, AttributeSetting> | 是 | {} | 属性编辑器配置，键为属性名 | 见下表 `attributes` |
| slots | SlotSetting[] | 否 | [] | 插槽配置列表 | 见下表 `slots` |
| events | EventSetting[] | 否 | [] | 事件配置列表 | 见下表 `events` |
| directives | DirectiveSetting[] | 否 | [] | 指令配置列表 | 见下表 `directives` |
| hideStyleConfig | boolean | 否 | false | 是否隐藏样式配置标签页 | true |

### AttributeSetting 属性说明

`AttributeSetting` 定义了单个属性在属性面板中的表现形式和行为。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| title | string | 是 | - | 属性在面板上显示的标签 | "最大长度" |
| description | string | 否 | - | 鼠标悬停时的提示信息 | "输入框的最大字符数" |
| settingType | string | 是 | - | 使用哪个组件来编辑该属性 | "el-input-number" |
| defaultValue | any | 否 | - | 属性的默认值 | 100 |
| attributes | Record<string, any> | 否 | - | 传递给编辑器组件本身的属性 | `{"min": 0, "max": 100}` |
| dataType | string | 否 | - | 数据类型，用于数据选择器筛选 | "string" |

### SlotSetting 属性说明

`SlotSetting` 定义了组件可用的插槽配置。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | - | 插槽名称 | "header" |
| title | string | 否 | - | 插槽在界面上显示的标题 | "头部插槽" |
| description | string | 否 | - | 插槽的描述信息 | "卡片的头部区域" |

### EventSetting 属性说明

`EventSetting` 定义了组件可触发的事件。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | - | 事件名称 (不带 on 前缀) | "click" |
| title | string | 否 | - | 事件在界面上显示的标题 | "点击时触发" |
| description | string | 否 | - | 事件的描述信息 | "当按钮被点击时触发" |

### DirectiveSetting 属性说明

`DirectiveSetting` 定义了组件支持的指令配置。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | - | 指令名称 (不带 v- 前缀) | "show" |
| title | string | 否 | - | 指令在界面上显示的标题 | "条件显示" |
| description | string | 否 | - | 指令的描述信息 | "根据条件显示或隐藏元素" |

## 示例数据

```json
{
  "el-input": {
    "attributes": {
      "placeholder": {
        "title": "占位符",
        "settingType": "el-input",
        "description": "输入框的占位文本",
        "defaultValue": "请输入"
      },
      "clearable": {
        "title": "可清空",
        "settingType": "el-switch",
        "description": "是否显示清空按钮"
      },
      "type": {
        "title": "类型",
        "settingType": "el-select",
        "attributes": {
          "options": [
            { "name": "text", "title": "文本" },
            { "name": "textarea", "title": "多行文本" },
            { "name": "password", "title": "密码" }
          ],
          "props": { "value": "name", "label": "title" }
        }
      }
    },
    "events": [
      {
        "name": "blur",
        "title": "失焦时触发",
        "description": "输入框失去焦点时触发"
      }
    ],
    "hideStyleConfig": false
  }
}
```

## 常用编辑器类型 (settingType)

| 类型名称 | 说明 | 适用场景 |
| :--- | :--- | :--- |
| `el-input` | 文本输入框 | 简单的字符串属性 |
| `el-input-number` | 数字输入框 | 数值类型的属性 |
| `el-switch` | 开关 | 布尔类型的属性 (true/false) |
| `el-select` | 下拉选择框 | 枚举类型的属性，需配置 `attributes.options` |
| `EmColorPicker` | 颜色选择器 | 颜色属性 |
| `EmArrayEditor` | 数组编辑器 | 数组类型的属性 |
| `EmObjectEditor` | 对象编辑器 | 复杂的对象或 JSON 数据 |
| `EmDataSelector` | 数据选择器 | 引用变量或选择数据源 |
| `EmIconSelector` | 图标选择器 | 选择 Element Plus 图标 |
| `EmRulesEditor` | 规则编辑器 | 表单校验规则 |
| `EmTableColumnsPanel` | 表格列配置 | 表格列配置面板 |

## hideStyleConfig 使用说明

当设置 `hideStyleConfig: true` 时，该组件在属性面板中将不显示"样式"标签页。适用于以下场景：

- 纯逻辑组件（如 `el-option`）
- 不需要自定义样式的组件
- 样式由父组件控制的子组件

```json
{
  "el-option": {
    "attributes": {
      "label": { "title": "标签", "settingType": "el-input" },
      "value": { "title": "值", "settingType": "el-input" }
    },
    "hideStyleConfig": true
  }
}
```
