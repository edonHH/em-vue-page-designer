<template>
  <el-collapse-item :name="COLLAPSE_NAMES.EVENTS"
    v-if="componentAttributeConfig[selectedComponent.panelComponent]?.events?.length > 0">
    <template #title>
      <div class="collapse-title">
        <el-icon class="collapse-icon">
          <Lightning />
        </el-icon>
        <span>事件配置</span>
      </div>
    </template>
    <div class="collapse-content">
      <div class="add-attr-section" v-if="selectableEvents.length">
        <el-form-item label="添加事件" style="margin-bottom: 0">
          <div class="add-attr-row">
            <el-select v-model="selectEvent" placeholder="选择要添加的事件" filterable clearable
              class="attr-select">
              <el-option v-for="evt in selectableEvents" :key="evt.name" :label="evt.title"
                :value="evt.name" />
            </el-select>
            <el-button type="primary" plain circle @click="onAddEventConfirm">
              <el-icon>
                <Plus />
              </el-icon>
            </el-button>
          </div>
        </el-form-item>
      </div>
      <el-form-item label-position="top" label="事件列表">
        <el-table :data="Object.keys(selectedComponent.events || {})" size="small">
          <el-table-column label="事件" width="120">
            <template #default="scope">
              <span class="attr-label">
                {{ scope.row }}
                <span
                  v-if="selectedComponent.events && selectedComponent.events[scope.row] && selectedComponent.events[scope.row].title">
                  （{{ selectedComponent.events[scope.row].title }}）
                </span>
                <el-tooltip
                  v-if="selectedComponent.events && selectedComponent.events[scope.row] && selectedComponent.events[scope.row].description"
                  :content="selectedComponent.events[scope.row].description" placement="top">
                  <el-icon class="info-icon">
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
          </el-table-column>
          <el-table-column label="处理方法">
            <template #default="scope">
              <el-select v-model="selectedComponent.events[scope.row].selectMethod" placeholder="选择或输入函数"
                size="small" filterable allow-create default-first-option style="width: 100%" clearable>
                <el-option v-for="methodName in availableMethods" :key="methodName" :label="methodName"
                  :value="methodName" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="传参" width="120">
            <template #default="scope">
              <el-select v-model="selectedComponent.events[scope.row].params" multiple filterable
                allow-create default-first-option placeholder="参数" size="small" style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" width="90">
            <template #default="scope">
              <el-tooltip content="编辑/新增函数" placement="top">
                <el-button type="primary" link class="edit-btn"
                  @click="$emit('edit-function', scope.row, selectedComponent.events[scope.row])">
                  <el-icon>
                    <EditPen />
                  </el-icon>
                </el-button>
              </el-tooltip>
              <el-button type="danger" link class="del-btn" @click="removeEvent(scope.row)">
                <el-icon>
                  <Delete />
                </el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </div>
  </el-collapse-item>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElCollapseItem, ElIcon, ElFormItem, ElSelect, ElOption, ElButton, ElTooltip, ElTable, ElTableColumn } from 'element-plus'
import { Lightning, Plus, Delete, EditPen, InfoFilled } from '@element-plus/icons-vue'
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
  availableMethods: {
    type: Array,
    default: () => []
  }
})

defineEmits(['edit-function'])

// 选中的待添加事件名
const selectEvent = ref('')

/**
 * 可选的事件列表（排除已有的）
 */
const selectableEvents = computed(() => {
  const cfg = props.componentAttributeConfig[props.selectedComponent.panelComponent] || {}
  const events = Array.isArray(cfg.events) ? cfg.events : []
  const selected = props.selectedComponent && typeof props.selectedComponent.events === 'object' && props.selectedComponent.events
    ? props.selectedComponent.events
    : {}
  return events.filter((evt) => evt && evt.name && !(evt.name in selected))
})

/**
 * 确认添加选中的事件
 */
const onAddEventConfirm = () => {
  const name = selectEvent.value
  if (!name) return
  const cfg = props.componentAttributeConfig[props.selectedComponent.panelComponent] || {}
  const events = Array.isArray(cfg.events) ? cfg.events : []
  const evt = events.find((e) => e && e.name === name)
  if (!evt) return
  const target =
    (props.selectedComponent && typeof props.selectedComponent.events === 'object' && props.selectedComponent.events) ||
    (props.selectedComponent.events = {})
  if (name in target) return
  const cloned = _.cloneDeep(evt)
  // eslint-disable-next-line no-unused-vars
  const { name: _omitName, ...rest } = cloned || {}
  target[name] = {
    ...rest,
    params: Array.isArray(rest.params) ? rest.params : [],
    type: 'custom',
    selectMethod: '',
    description: rest.description || ''
  }
  selectEvent.value = ''
}

/**
 * 移除指定的事件
 * @param {string} name 事件名
 */
const removeEvent = (name) => {
  const target =
    (props.selectedComponent && typeof props.selectedComponent.events === 'object' && props.selectedComponent.events) ||
    (props.selectedComponent.events = {})
  if (name in target) {
    delete target[name]
  }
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

.attr-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.info-icon {
  color: #909399;
  cursor: help;
  font-size: 13px;
}

.del-btn {
  padding: 0 4px;
  margin-left: 4px;
  color: #f56c6c;
}
</style>
