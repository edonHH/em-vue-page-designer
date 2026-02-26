<template>
  <el-collapse-item :name="COLLAPSE_NAMES.DIRECTIVES"
    v-if="componentAttributeConfig[selectedComponent.panelComponent]?.directives?.length > 0">
    <template #title>
      <div class="collapse-title">
        <el-icon class="collapse-icon">
          <MagicStick />
        </el-icon>
        <span>指令配置</span>
      </div>
    </template>
    <div class="collapse-content">
      <div class="add-attr-section" v-if="selectableDirectives.length">
        <el-form-item label="添加指令" style="margin-bottom: 0">
          <div class="add-attr-row">
            <el-select v-model="selectDirective" placeholder="选择要添加的指令" filterable clearable
              class="attr-select">
              <el-option v-for="dir in selectableDirectives" :key="dir.name" :label="dir.title"
                :value="dir.name" />
            </el-select>
            <el-button type="primary" plain circle @click="onAddDirectiveConfirm">
              <el-icon>
                <Plus />
              </el-icon>
            </el-button>
          </div>
        </el-form-item>
      </div>
      <el-form-item label-position="top" label="指令列表">
        <el-table :data="Object.keys(selectedComponent.directives || {})" size="small">
          <el-table-column label="指令">
            <template #default="scope">
              <span class="attr-label">
                {{ scope.row }}
                <span
                  v-if="selectedComponent.directives && selectedComponent.directives[scope.row] && selectedComponent.directives[scope.row].title">
                  （{{ selectedComponent.directives[scope.row].title }}）
                </span>
                <el-tooltip
                  v-if="selectedComponent.directives && selectedComponent.directives[scope.row] && selectedComponent.directives[scope.row].description"
                  :content="selectedComponent.directives[scope.row].description" placement="top">
                  <el-icon class="info-icon">
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
          </el-table-column>
          <el-table-column label="表达式">
            <template #default="scope">
              <el-input v-model="selectedComponent.directives[scope.row].expression"
                placeholder="请输入指令表达式（例如：tableData.id === 1）" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" width="70">
            <template #default="scope">
              <el-button type="danger" link class="del-btn" @click="removeDirective(scope.row)">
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
import { ElCollapseItem, ElIcon, ElFormItem, ElSelect, ElOption, ElButton, ElTooltip, ElTable, ElTableColumn, ElInput } from 'element-plus'
import { MagicStick, Plus, Delete, InfoFilled } from '@element-plus/icons-vue'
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
  }
})

// 选中的待添加指令名
const selectDirective = ref('')

// 可选的指令列表（排除已有的）
const selectableDirectives = computed(() => {
  const cfg = props.componentAttributeConfig[props.selectedComponent.panelComponent] || {}
  const directives = Array.isArray(cfg.directives) ? cfg.directives : []
  const selected = props.selectedComponent && typeof props.selectedComponent.directives === 'object' && props.selectedComponent.directives
    ? props.selectedComponent.directives
    : {}
  return directives.filter((dir) => dir && dir.name && !(dir.name in selected))
})

/**
 * 确认添加选中的指令
 */
const onAddDirectiveConfirm = () => {
  const name = selectDirective.value
  if (!name) return
  const cfg = props.componentAttributeConfig[props.selectedComponent.panelComponent] || {}
  const directives = Array.isArray(cfg.directives) ? cfg.directives : []
  const dir = directives.find((d) => d && d.name === name)
  if (!dir) return
  const target =
    (props.selectedComponent && typeof props.selectedComponent.directives === 'object' && props.selectedComponent.directives) ||
    (props.selectedComponent.directives = {})
  if (name in target) return
  const cloned = _.cloneDeep(dir)
  // eslint-disable-next-line no-unused-vars
  const { name: _omitName, ...rest } = cloned || {}
  target[name] = {
    ...rest,
    expression: typeof rest.expression === 'string' && rest.expression ? rest.expression : 'true'
  }
  selectDirective.value = ''
}

/**
 * 移除指定的指令
 * @param {string} name 指令名
 */
const removeDirective = (name) => {
  const target =
    (props.selectedComponent && typeof props.selectedComponent.directives === 'object' && props.selectedComponent.directives) ||
    (props.selectedComponent.directives = {})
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
