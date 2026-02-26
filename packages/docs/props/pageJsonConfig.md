# pageJsonConfig

`pageJsonConfig` 是核心的响应式数据对象，用于存储页面的设计结果。它包含三个主要部分：模板结构、脚本逻辑和样式定义。

## 类型定义

```typescript
interface PageJsonConfig {
  template: ComponentNode[]; // 组件树结构
  script: ScriptConfig;      // 页面逻辑脚本配置
  style: StyleConfig;        // 页面全局样式配置
}
```

### ScriptConfig 属性说明

`script` 对象用于定义页面的数据模型和方法。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| data | Record<string, any> | 是 | {} | 页面数据模型 (响应式数据) | `{"formData": {"name": ""}}` |
| methods | Record<string, MethodDefinition> | 是 | {} | 页面方法定义 | 见下方示例 |
| [key: string] | any | 否 | - | 其他 Vue script 选项 | - |

### ComponentNode 属性说明

`ComponentNode` 是组件树中的基本节点，描述了一个具体的组件实例。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| id | string | 是 | (自动生成) | 组件实例的唯一标识 | "cmp_1700000000_123" |
| emTitle | string | 是 | - | 组件在设计器中显示的标题 | "卡片" |
| canvasComponent | string | 是 | - | 画布中渲染的 Vue 组件名 | "el-card" |
| vueComponent | string | 是 | - | 生成代码时使用的组件名 | "el-card" |
| panelComponent | string | 否 | - | 属性面板对应的组件类型 | "el-card" |
| emKey | string | 是 | - | 组件标识前缀 | "elCard" |
| interactiveOverlay | boolean | 否 | false | 是否启用交互层，用于弹出类组件在设计模式下阻止弹出行为 | true |
| attributes | Record<string, any> | 是 | {} | 组件属性值集合 | `{"header": "标题"}` |
| attributeSettings | Record<string, AttributeSetting> | 否 | {} | 属性的高级配置 (如变量绑定) | - |
| slots | SlotDefinition[] | 否 | [] | 插槽定义 | 见下表 `slots` |
| children | ComponentNode[] | 否 | [] | 子组件列表 (通常用于默认插槽) | - |
| styles | ComponentStyle | 否 | {} | 组件样式配置 | 见下表 `styles` |
| events | Record<string, EventConfig> | 否 | {} | 事件配置 | 见下表 `events` |
| directives | Record<string, DirectiveConfig> | 否 | {} | 指令配置 | 见下表 `directives` |
| important | Record<string, any> | 否 | {} | 重要的内部元数据 | `{"noTag": true}` |

### SlotDefinition 属性说明

描述组件的一个插槽及其包含的内容。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| name | string | 是 | "default" | 插槽名称 | "header" |
| title | string | 否 | - | 插槽显示标题 | "头部插槽" |
| children | ComponentNode[] | 是 | [] | 插槽内包含的子组件列表 | - |

### ComponentStyle 属性说明

描述组件的样式信息。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| className | string | 否 | "" | 自定义类名 | "my-card" |
| properties | Record<string, string> | 否 | {} | CSS 属性键值对 | `{"width": "100%", "color": "red"}` |

### EventConfig 属性说明

描述组件的事件绑定配置。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| title | string | 否 | - | 事件显示名称 | "点击事件" |
| description | string | 否 | - | 事件描述 | "按钮点击时触发" |
| selectMethod | string | 否 | - | 绑定的方法名 | "handleSubmit" |
| params | string[] | 否 | [] | 事件参数列表 | `["value", "index"]` |

### DirectiveConfig 属性说明

描述组件的指令配置。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| type | string | 是 | - | 指令类型 | "show", "if", "for" |
| value | string | 否 | - | 指令值表达式 | "isVisible" |

### AttributeSetting 属性说明

描述属性的高级配置。

| 名称 | 类型 | 是否必填 | 默认值 | 说明 | 例子 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| type | string | 是 | 'static' | 值类型：`static`(静态值), `new`(新建变量), `reference`(引用变量) | "static" |
| isModelValue | boolean | 否 | false | 是否为双向绑定属性 (v-model) | true |

## 示例数据

```json
{
  "template": [
    {
      "id": "cmp_1",
      "emTitle": "卡片 Card",
      "canvasComponent": "el-card",
      "vueComponent": "el-card",
      "attributes": {
        "header": "新增学校信息",
        "shadow": "always"
      },
      "slots": [
        {
          "name": "default",
          "children": [
            {
              "id": "cmp_2",
              "emTitle": "输入框",
              "canvasComponent": "el-input",
              "attributes": {
                "placeholder": "请输入"
              },
              "attributeSettings": {
                "placeholder": {
                  "type": "static"
                }
              },
              "events": {
                "blur": {
                  "title": "失焦事件",
                  "selectMethod": "handleBlur"
                }
              }
            }
          ]
        }
      ],
      "styles": {
        "className": "info-card",
        "properties": {
          "margin-bottom": "20px"
        }
      }
    }
  ],
  "script": {
    "data": {
      "formData": {
        "schoolName": ""
      }
    },
    "methods": {}
  },
  "style": {}
}
```

## 使用说明

- **双向绑定**: 该属性是双向绑定的。设计器内部的操作（拖拽、修改属性）会直接修改此对象。
- **初始化**: 传入空结构 `{ template: [], script: { data: {}, methods: {} }, style: {} }` 即可，设计器会自动填充。
- **持久化**: 保存页面设计时，只需将此对象序列化为 JSON 字符串存储即可。

## interactiveOverlay 使用说明

当组件具有弹出交互行为（如日期选择器、下拉选择器）时，在设计模式下这些弹出行为会干扰组件的选中操作。设置 `interactiveOverlay: true` 后，设计器会在组件上方覆盖一个透明层，阻止弹出行为，确保组件可以正常被选中。

```json
{
  "emTitle": "日期选择器",
  "canvasComponent": "el-date-picker",
  "interactiveOverlay": true
}
```
