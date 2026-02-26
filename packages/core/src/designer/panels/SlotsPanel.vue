<template>
  <el-collapse-item :name="COLLAPSE_NAMES.SLOTS"
    v-if="componentAttributeConfig[selectedComponent.panelComponent]?.slots?.length > 0">
    <template #title>
      <div class="collapse-title">
        <el-icon class="collapse-icon">
          <Coin />
        </el-icon>
        <span>插槽配置</span>
      </div>
    </template>
    <div class="collapse-content">
      <div class="add-attr-section">
        <el-form-item label="添加插槽" style="margin-bottom: 0">
          <div class="add-attr-row">
            <el-select v-model="selectSlot" :options="selectableSlots"
              :props="{ value: 'name', label: 'title' }" placeholder="选择插槽" filterable clearable
              class="attr-select" />
            <el-button type="primary" plain circle @click="addSlot">
              <el-icon>
                <Plus />
              </el-icon>
            </el-button>
          </div>
        </el-form-item>
      </div>
      <el-form-item label-position="top" label="插槽结构">
        <el-tree style="width: 100%" :data="selectedComponent.slots" node-key="id" default-expand-all draggable
          :allow-drop="allowDrop" :allow-drag="allowDrag"
          :expand-on-click-node="false" :props="{ children: 'children', label: 'title' }">
          <template #default="{ node, data }">
            <div class="custom-tree-node" @dblclick.stop="handleNodeDblClick(data)">
              <!-- 插槽节点 -->
              <div v-if="!data.panelComponent" class="slot-node">
                <span class="node-icon">
                  <el-icon>
                    <Coin />
                  </el-icon>
                </span>
                <span class="node-label">{{ data.title || data.name }}</span>
                <span class="node-actions">
                  <el-tooltip :content="isSlotEditing(data) ? '关闭插槽编辑' : '详细编辑插槽'" placement="top">
                    <el-button :type="isSlotEditing(data) ? 'warning' : 'primary'" link @click.stop="handleSlotSelect(data)">
                      <el-icon>
                        <Hide v-if="isSlotEditing(data)" />
                        <View v-else />
                      </el-icon>
                    </el-button>
                  </el-tooltip>
                  <el-tooltip content="添加纯文本" placement="top">
                    <el-button type="primary" link @click.stop="$emit('add-text', data)">
                      <el-icon>
                        <Plus />
                      </el-icon>
                    </el-button>
                  </el-tooltip>
                  <el-button type="danger" link @click.stop="removeSlot(data)">
                    <el-icon>
                      <Delete />
                    </el-icon>
                  </el-button>
                </span>
              </div>
              <!-- 组件节点 -->
              <div v-else class="component-node">
                <span class="node-icon" v-if="data.panelComponent === 'text'">
                  <el-icon>
                    <CollectionTag />
                  </el-icon>
                </span>
                <span class="node-label" :class="{ 'text-node-label': data.panelComponent === 'text' }">
                  {{ getComponentLabel(data) }}
                </span>
                <span class="node-actions">
                  <el-tooltip v-if="data.panelComponent === 'text'" content="编辑文本" placement="top">
                    <el-button type="primary" link @click.stop="$emit('edit-text', data)">
                      <el-icon>
                        <EditPen />
                      </el-icon>
                    </el-button>
                  </el-tooltip>
                  <el-button type="danger" link @click.stop="removeComponent(node, data)">
                    <el-icon>
                      <Delete />
                    </el-icon>
                  </el-button>
                </span>
              </div>
            </div>
          </template>
        </el-tree>
      </el-form-item>
    </div>
  </el-collapse-item>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElCollapseItem, ElIcon, ElFormItem, ElSelect, ElButton, ElTooltip, ElTree } from 'element-plus'
import { Coin, Plus, Delete, View, Hide, EditPen, CollectionTag } from '@element-plus/icons-vue'
import { COLLAPSE_NAMES } from '../constants'
import _ from 'lodash'

const props = defineProps({
  selectedComponent: {
    type: Object,
    required: true
  },
  componentAttributeConfig: {
    type: Object,
    required: true
  },
  currentEditingSlot: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['open-slot-editor', 'close-slot-editor', 'add-text', 'edit-text', 'select-component'])

// 选中的待添加插槽名
const selectSlot = ref('')

// 可选的插槽列表（排除已有的）
const selectableSlots = computed(() => {
  const cfg = props.componentAttributeConfig[props.selectedComponent.panelComponent] || {}
  const slots = cfg.slots || []
  const selectedSlots = props.selectedComponent.slots || []
  const selectedSlotNames = new Set(selectedSlots.map(s => s.name))
  return slots.filter(slot => !selectedSlotNames.has(slot.name))
})

/**
 * 为当前组件添加插槽
 */
const addSlot = () => {
  const slotName = selectSlot.value
  if (!slotName) return

  // 确保 slots 数组存在
  if (!props.selectedComponent.slots) {
    props.selectedComponent.slots = []
  }

  // 检查是否已存在
  if (props.selectedComponent.slots.some(s => s.name === slotName)) {
    selectSlot.value = ''
    return
  }

  const configSlots = props.componentAttributeConfig[props.selectedComponent.panelComponent]?.slots || []
  const targetSlot = configSlots.find(s => s.name === slotName)

  if (targetSlot) {
    props.selectedComponent.slots.push(_.cloneDeep(targetSlot))
    selectSlot.value = ''
  }
}

/**
 * 允许拖拽的节点：只有组件可以拖拽
 */
const allowDrag = (node) => {
  return !!node.data.panelComponent
}

/**
 * 允许放置的规则
 */
const allowDrop = (draggingNode, dropNode, type) => {
  // 1. 如果目标是插槽节点
  if (!dropNode.data.panelComponent) {
    // 只能作为 inner 放入插槽
    return type === 'inner'
  }

  // 2. 如果目标是组件节点
  if (dropNode.data.panelComponent) {
    // 不能作为 inner 放入组件
    return type !== 'inner'
  }

  return false
}

/**
 * 节点双击事件：选中组件
 */
const handleNodeDblClick = (data) => {
  if (data.panelComponent) {
    emit('select-component', data)
  }
}

/**
 * 判断插槽是否正在编辑
 */
const isSlotEditing = (data) => {
  if (!props.currentEditingSlot) return false
  return props.currentEditingSlot === data
}

/**
 * 选择插槽进行预览
 */
const handleSlotSelect = (data) => {
  if (isSlotEditing(data)) {
    emit('close-slot-editor')
  } else {
    emit('open-slot-editor', data)
  }
}

/**
 * 移除插槽
 */
const removeSlot = (data) => {
  const index = props.selectedComponent.slots.indexOf(data)
  if (index > -1) {
    props.selectedComponent.slots.splice(index, 1)
  }
}

/**
 * 移除组件
 */
const removeComponent = (node, data) => {
  const parent = node.parent
  const children = parent.data.children || parent.data
  if (Array.isArray(children)) {
    const index = children.indexOf(data)
    if (index > -1) {
      children.splice(index, 1)
    }
  }
}

/**
 * 获取组件显示标签
 */
const getComponentLabel = (data) => {
  if (data.panelComponent === 'text' && data.important?.text) {
    return data.important.text.length > 10 ? data.important.text.substring(0, 10) + '...' : data.important.text
  }
  return data.emTitle || data.id
}
</script>

<style scoped lang="less">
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

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  font-size: 13px;
  padding-right: 8px;
  overflow: hidden;
}

::deep(.el-tree-node) {
  display: flex;
  flex-direction: column;
}

::deep(.el-tree-node__content) {
  display: flex;
  width: 100%;
  box-sizing: border-box;
}

::deep(.el-tree-node__content > .custom-tree-node) {
  flex: 1;
  width: 100%;
}

.slot-node,
.component-node {
  display: flex;
  align-items: center;
  width: 100%;
  justify-content: space-between;
}

.node-icon {
  margin-right: 6px;
  display: flex;
  align-items: center;
  color: #909399;
}

.node-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 12px;
}

.node-actions {
  display: flex;
  align-items: center;
  opacity: 1;
}

.custom-tree-node:hover .node-actions {
  opacity: 1;
}

.text-node-label {
  color: #409eff;
  font-weight: 500;
}
</style>
