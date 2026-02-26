<template>
  <div class="property-panel-wrapper">
    <div class="property-panel-container">
      <div class="panel-header">
        <div v-if="selectedComponent && selectedComponent.id" class="selected-component-header">
          <span class="component-name">{{ selectedComponent.emTitle }}</span>
          <span class="component-id">#{{ selectedComponent.id }}</span>
        </div>
        <h3 v-else>属性设置</h3>
      </div>
      <div class="panel-content">
        <div v-if="selectedComponent.emTitle" class="property-form">
          <el-form label-width="auto" label-position="left" size="small">
            <el-collapse v-model="activeNames">
              <!-- 基础信息面板 -->
              <BasicInfoPanel
                :selected-component="selectedComponent"
                :current-node-info="currentNodeInfo"
                :has-child="hasChild"
                :field-error="getFieldError('emKey')"
                @select-parent="handleSelectParent"
                @select-prev="handleSelectPrev"
                @select-next="handleSelectNext"
                @select-child="handleSelectChild"
              />

              <!-- 重要属性面板 -->
              <el-collapse-item name="important" v-if="
                componentAttributeConfig[selectedComponent.panelComponent]?.important &&
                Object.keys(componentAttributeConfig[selectedComponent.panelComponent].important).length > 0
              ">
                <template #title>
                  <div class="collapse-title">
                    <el-icon class="collapse-icon">
                      <Star />
                    </el-icon>
                    <span>重要属性</span>
                  </div>
                </template>
                <div class="collapse-content">
                  <template v-if="componentAttributeConfig[selectedComponent.panelComponent]?.important">
                    <el-form-item
                      v-for="(config, key) in componentAttributeConfig[selectedComponent.panelComponent].important"
                      :key="key" :label="config.title || key" :error="getFieldError('important.' + key)">
                      <template v-if="selectedComponent.important">
                        <component :is="getComponent(config.settingType)" v-model="selectedComponent.important[key]"
                          v-bind="config.attributes" style="width: 100%" />
                      </template>
                    </el-form-item>
                  </template>
                </div>
              </el-collapse-item>

              <!-- 属性配置面板 -->
              <el-collapse-item name="properties" v-if="
                Object.keys(
                  componentAttributeConfig[selectedComponent.panelComponent]
                    ?.attributes || {}
                ).length > 0
              ">
                <template #title>
                  <div class="collapse-title">
                    <el-icon class="collapse-icon">
                      <Document />
                    </el-icon>
                    <span>属性配置</span>
                  </div>
                </template>
                <div class="collapse-content">
                  <div class="add-attr-section">
                    <el-form-item label="添加属性" style="margin-bottom: 0">
                      <div class="add-attr-row">
                        <el-select v-model="selectAttr" placeholder="选择要添加的属性" filterable clearable class="attr-select">
                          <el-option v-for="opt in addableAttributeOptions" :key="opt.name"
                            :label="`${opt.title} (${opt.name})`" :value="opt.name">
                            <span style="float: left">{{ opt.title }}</span>
                            <span
                              style="float: right; color: var(--el-text-color-secondary); font-size: 13px; margin-left: 10px;">
                              {{ opt.name }}
                            </span>
                          </el-option>
                        </el-select>
                        <el-button type="primary" plain circle @click="onAddAttributeConfirm">
                          <el-icon>
                            <Plus />
                          </el-icon>
                        </el-button>
                      </div>
                    </el-form-item>
                  </div>
                  <div class="attr-list-container">
                    <div class="attr-list-header">属性列表</div>
                    <div v-if="selectedComponent.attributes" class="attr-list">
                      <div v-for="attrName in Object.keys(selectedComponent.attributes)" :key="attrName"
                        class="attr-item-wrapper">
                        <template
                          v-if="componentAttributeConfig[selectedComponent.panelComponent]?.attributes?.[attrName]">
                          <AttributeEditor
                            v-model="selectedComponent.attributes[attrName]"
                            :attr-name="attrName"
                            :selected-component="selectedComponent"
                            :attr-config="componentAttributeConfig[selectedComponent.panelComponent].attributes[attrName]"
                            :root-config="rootConfig"
                            :scope-data="scopeData"
                            @remove="removeAttribute(attrName)"
                          />
                        </template>
                      </div>
                    </div>
                  </div>
                </div>
              </el-collapse-item>

              <!-- 插槽配置面板 -->
              <SlotsPanel
                :selected-component="selectedComponent"
                :component-attribute-config="componentAttributeConfig"
                :current-editing-slot="currentEditingSlot"
                @open-slot-editor="openSlotEditor"
                @close-slot-editor="closeSlotEditor"
                @add-text="addTextWithInput"
                @edit-text="editText"
                @select-component="handleSelectComponent"
              />

              <!-- 事件配置面板 -->
              <EventsPanel
                :selected-component="selectedComponent"
                :component-attribute-config="componentAttributeConfig"
                :available-methods="availableMethods"
                @edit-function="handleEditFunction"
              />

              <!-- 指令配置面板 -->
              <DirectivesPanel
                :selected-component="selectedComponent"
                :component-attribute-config="componentAttributeConfig"
              />

              <!-- 样式配置面板 -->
              <StylesPanel
                :selected-component="selectedComponent"
                :component-attribute-config="componentAttributeConfig"
                :common-style-options="commonStyleOptions"
              />
            </el-collapse>
          </el-form>
        </div>
        <div v-else class="no-selection">
          <el-empty description="请选择组件查看属性" />
        </div>
      </div>
    </div>
    <EmFunctionEditor v-model="functionEditorVisible" :initial-data="currentEditingFunctionData"
      @confirm="onFunctionEditorConfirm" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { usePageDesigner } from './composables/usePageDesigner'
import { ElEmpty, ElCollapse, ElCollapseItem, ElIcon, ElMessageBox, ElFormItem, ElSelect, ElOption, ElButton } from 'element-plus'
import {
  Document,
  Star,
  Plus
} from '@element-plus/icons-vue'
import AttributeEditor from './AttributeEditor.vue'
import EmFunctionEditor from './components/EmFunctionEditor.vue'
import BasicInfoPanel from './panels/BasicInfoPanel.vue'
import SlotsPanel from './panels/SlotsPanel.vue'
import EventsPanel from './panels/EventsPanel.vue'
import DirectivesPanel from './panels/DirectivesPanel.vue'
import StylesPanel from './panels/StylesPanel.vue'
import { DEFAULT_ACTIVE_NAMES, VALUE_TYPE } from './constants'
import { generateId } from './utils/idGenerator'
import _ from 'lodash'

const activeNames = ref(DEFAULT_ACTIVE_NAMES)

const {
  selectedComponent,
  pageJsonConfig,
  rootConfig,
  componentAttributeConfig,
  validationErrors,
  openSlotEditor,
  closeSlotEditor,
  currentEditingSlot,
  propertyPanelComponentMap,
  commonStyleOptions
} = usePageDesigner()

// 兼容旧代码的变量名引用
const selectedComponentRef = selectedComponent

const functionEditorVisible = ref(false)
const currentEditingEvent = ref({
  name: '',
  data: {}
})
const currentEditingFunctionData = ref({})

const availableMethods = computed(() => {
  return Object.keys(rootConfig.value?.script?.methods || {})
})

const handleEditFunction = (eventName, eventData) => {
  currentEditingEvent.value = { name: eventName, data: eventData }
  const funcName = eventData.selectMethod || (selectedComponent.value.emKey + 'On' + _.capitalize(eventName))

  const methodData = rootConfig.value?.script?.methods?.[funcName]

  currentEditingFunctionData.value = {
    name: funcName,
    description: methodData?.description || eventData.description || '',
    params: methodData?.params || eventData.params || [],
    body: methodData?.content || ''
  }
  functionEditorVisible.value = true
}

const onFunctionEditorConfirm = (data) => {
  const { name, description, params, body } = data

  if (!rootConfig.value.script) rootConfig.value.script = {}
  if (!rootConfig.value.script.methods) rootConfig.value.script.methods = {}

  rootConfig.value.script.methods[name] = {
    params: params,
    functionName: name,
    description: description,
    content: body
  }

  const evt = selectedComponent.value.events[currentEditingEvent.value.name]
  if (evt) {
    evt.selectMethod = name
    evt.description = description
    evt.type = 'custom'
    if ('method' in evt) {
      delete evt.method
    }
  }
}

/**
 * 递归查找组件节点信息
 */
const findNode = (items, targetId, parent = null, parentList = items) => {
  if (!Array.isArray(items)) return null
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.id === targetId) {
      return { item, parent, parentList, index: i }
    }
    if (item.children && item.children.length > 0) {
      const result = findNode(item.children, targetId, item, item.children)
      if (result) return result
    }
    if (item.slots && Array.isArray(item.slots)) {
      for (const slot of item.slots) {
        if (slot.children && Array.isArray(slot.children)) {
          const result = findNode(slot.children, targetId, item, slot.children)
          if (result) return result
        }
      }
    }
  }
  return null
}

/**
 * 获取当前组件的祖先链
 */
const getAncestors = (items, targetId, chain = []) => {
  if (!Array.isArray(items)) return null
  for (const item of items) {
    if (item.id === targetId) {
      return chain
    }
    
    if (item.children && item.children.length > 0) {
      const res = getAncestors(item.children, targetId, [...chain, { item, slotName: 'default' }])
      if (res) return res
    }

    if (item.slots && Array.isArray(item.slots)) {
      for (const slot of item.slots) {
        if (slot.children && Array.isArray(slot.children)) {
           const res = getAncestors(slot.children, targetId, [...chain, { item, slotName: slot.name }])
           if (res) return res
        }
      }
    }
  }
  return null
}

// 解析作用域数据
const scopeData = computed(() => {
  if (!selectedComponent.value || !selectedComponent.value.id) return []
  
  const ancestors = getAncestors(pageJsonConfig.value.template, selectedComponent.value.id)
  if (!ancestors) return []

  let scopes = []

  for (const { item, slotName } of ancestors) {
    const config = componentAttributeConfig.value[item.panelComponent]
    if (!config || !config.slots) continue

    const slotConfig = config.slots.find(s => s.name === slotName)
    if (slotConfig && slotConfig.params) {
       const params = _.cloneDeep(slotConfig.params)
       
       const processParams = (paramList) => {
         if (!Array.isArray(paramList)) return
         for (const param of paramList) {
           if (param.ref) {
             const { component, attribute, handle } = param.ref
             const targetAncestor = [...ancestors].reverse().find(a => a.item.panelComponent === component)
             
             if (targetAncestor) {
               const attrValue = targetAncestor.item.attributes?.[attribute]

               if (attrValue && typeof attrValue === 'string') {
                 const dataSchema = rootConfig.value.script?.data
                 if (Array.isArray(dataSchema)) {
                   const findSchemaNode = (schemaList, keyPath) => {
                     if (!schemaList || !keyPath || keyPath.length === 0) return null
                     const [head, ...tail] = keyPath
                     const node = schemaList.find(d => d.key === head)
                     if (!node) return null
                     if (tail.length === 0) return node
                     if (node.children) return findSchemaNode(node.children, tail)
                     return null
                   }
                   
                   const targetSchema = findSchemaNode(dataSchema, attrValue.split('.'))
                   
                   if (targetSchema) {
                     if (handle === 'array-item' && targetSchema.type === 'array' && targetSchema.children) {
                       param.children = _.cloneDeep(targetSchema.children)
                     }
                   }
                 }
               }
             }
           }
           if (param.children) {
             processParams(param.children)
           }
         }
       }
       
       processParams(params)
       scopes.push(...params)
    }
  }
  
  return scopes
})

// 当前选中组件的节点信息
const currentNodeInfo = computed(() => {
  if (!selectedComponent.value || !selectedComponent.value.id) return null
  return findNode(pageJsonConfig.value.template, selectedComponent.value.id)
})

const handleSelectParent = () => {
  const info = currentNodeInfo.value
  if (info && info.parent) {
    selectedComponentRef.value = info.parent
  }
}

const handleSelectPrev = () => {
  const info = currentNodeInfo.value
  if (info && info.index > 0) {
    selectedComponentRef.value = info.parentList[info.index - 1]
  }
}

const handleSelectNext = () => {
  const info = currentNodeInfo.value
  if (info && info.parentList && info.index < info.parentList.length - 1) {
    selectedComponentRef.value = info.parentList[info.index + 1]
  }
}

const hasChild = computed(() => {
  const info = currentNodeInfo.value
  if (!info || !info.item) return false
  if (info.item.children && info.item.children.length > 0) return true
  if (info.item.slots && Array.isArray(info.item.slots)) {
    return info.item.slots.some(slot => slot.children && slot.children.length > 0)
  }
  return false
})

const handleSelectChild = () => {
  const info = currentNodeInfo.value
  if (!hasChild.value) return

  const item = info.item

  if (item.children && item.children.length > 0) {
    selectedComponentRef.value = item.children[0]
    return
  }

  if (item.slots && Array.isArray(item.slots)) {
    for (const slot of item.slots) {
      if (slot.children && slot.children.length > 0) {
        selectedComponentRef.value = slot.children[0]
        return
      }
    }
  }
}

const handleSelectComponent = (data) => {
  selectedComponentRef.value = data
}

const getFieldError = (field) => {
  const id = selectedComponent.value && selectedComponent.value.id
  const map = validationErrors && validationErrors.value ? validationErrors.value : {}
  const comp = id ? map[id] || {} : {}
  return comp[field] || ''
}

const getComponent = (settingType) => {
  const map =
    propertyPanelComponentMap &&
      typeof propertyPanelComponentMap.value === 'object' &&
      'value' in propertyPanelComponentMap.value
      ? propertyPanelComponentMap.value.value
      : propertyPanelComponentMap.value
  if (map && settingType && map[settingType]) {
    return map[settingType]
  }
  return settingType || 'div'
}

const addTextWithInput = (slotData) => {
  ElMessageBox.prompt('请输入文本内容', '添加纯文本', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '文本内容不能为空',
    inputValue: '新文本'
  })
    .then(({ value }) => {
      const newTextComp = {
        id: generateId(),
        emTitle: "纯文本",
        canvasComponent: "EmPageText",
        vueComponent: "span",
        panelComponent: "text",
        noTag: true,
        hideStyleConfig: true,
        emKey: "text" + Math.floor(Math.random() * 1000),
        important: { text: value },
        attributes: {},
        attributeSettings: {},
        styles: {}
      }

      if (!slotData.children) {
        slotData.children = []
      }
      slotData.children.push(newTextComp)
    })
    .catch(() => {})
}

const editText = (data) => {
  ElMessageBox.prompt('请修改文本内容', '编辑文本', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: data.important?.text || ''
  })
    .then(({ value }) => {
      if (!data.important) data.important = {}
      data.important.text = value
    })
    .catch(() => {})
}

const addableAttributes = computed(() => {
  const cfg = componentAttributeConfig.value[selectedComponent.value.panelComponent] || {}
  const attrs = cfg.attributes || {}
  const selectedAttrs = (selectedComponent.value && selectedComponent.value.attributes) || {}
  return Object.entries(attrs).filter(([key]) => !(key in selectedAttrs))
})

const addableAttributeOptions = computed(() =>
  addableAttributes.value.map(([key, item]) => ({
    name: key,
    title: item.title
  }))
)

const selectAttr = ref('')

const onAddAttributeConfirm = () => {
  const key = selectAttr.value
  if (!key) return
  const cfg = componentAttributeConfig.value[selectedComponent.value.panelComponent] || {}
  const attrItem = (cfg.attributes || {})[key]
  if (!attrItem) return
  const target =
    (selectedComponent.value && selectedComponent.value.attributes) ||
    (selectedComponent.value.attributes = {})
  if (key in target) return
  target[key] = attrItem.defaultValue || null

  const settings =
    (selectedComponent.value && selectedComponent.value.attributeSettings) ||
    (selectedComponent.value.attributeSettings = {})
  if (attrItem.attributeSettings) {
    settings[key] = _.cloneDeep(attrItem.attributeSettings)
  } else {
    settings[key] = { type: VALUE_TYPE.STATIC }
  }

  if (settings[key].type === VALUE_TYPE.NEW || settings[key].isModelValue) {
    // syncToScriptData(key, target[key]) - 需要时实现
    if (settings[key].type === VALUE_TYPE.REFERENCE && settings[key].isModelValue) {
      // target[key] = getVariableName(selectedComponent.value, key) - 需要时实现
    }
  }
  selectAttr.value = ''
}

const removeAttribute = (key) => {
  const target =
    (selectedComponent.value && selectedComponent.value.attributes) ||
    (selectedComponent.value.attributes = {})
  if (key in target) {
    delete target[key]
  }
  const settings =
    (selectedComponent.value && selectedComponent.value.attributeSettings) ||
    (selectedComponent.value.attributeSettings = {})
  if (settings[key]) {
    delete settings[key]
  }
}
</script>

<style scoped lang="less">
.property-panel-wrapper {
  height: 100%;
  background-color: #fff;
  border-left: 1px solid #dcdfe6;
}

.property-panel-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #ffffff;
}

.panel-header {
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  background-color: #fff;

  h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }
}

.panel-content {
  flex: 1;
  padding: 10px;
  overflow-y: auto;
  background-color: #fff;
}

.property-form {
  padding: 0;
}

.collapse-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.collapse-icon {
  font-size: 16px;
}

.collapse-content {
  padding: 0 4px;
}

.no-selection {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.add-attr-section {
  background-color: #f9fafe;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  border: 1px dashed #dcdfe6;
}

.add-attr-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.attr-select {
  flex: 1;
  min-width: 0;
}

.attr-list-header {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.attr-list {
  display: flex;
  flex-direction: column;
}

.attr-item-wrapper {
  margin-bottom: 0;
}

.selected-component-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.component-name {
  font-weight: bold;
  font-size: 16px;
  color: #303133;
}

.component-id {
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}
</style>
