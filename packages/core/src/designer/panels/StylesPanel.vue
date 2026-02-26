<template>
  <el-collapse-item :name="COLLAPSE_NAMES.STYLES" v-if="!componentAttributeConfig[selectedComponent.panelComponent]?.hideStyleConfig">
    <template #title>
      <div class="collapse-title">
        <el-icon class="collapse-icon">
          <Pointer />
        </el-icon>
        <span>样式配置</span>
      </div>
    </template>
    <div class="collapse-content">
      <el-form-item label="Class名称">
        <el-input :model-value="selectedComponent.styles?.className"
          @update:model-value="val => ensureStyles().className = val" placeholder="请输入CSS类名" />
      </el-form-item>

      <div class="add-attr-section">
        <el-form-item label="添加样式" style="margin-bottom: 0">
          <div class="add-attr-row">
            <el-select v-model="newStyleKey" placeholder="属性名 (如 color)" filterable allow-create
              default-first-option class="attr-select" clearable @change="handleStyleKeyChange">
              <el-option v-for="item in commonStyleOptions" :key="item.value" :label="item.label"
                :value="item.value">
                <span style="float: left">{{ item.label }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.value }}</span>
              </el-option>
            </el-select>
            <el-input v-model="newStyleValue" placeholder="属性值 (如 red)" class="attr-select" />
            <el-button type="primary" plain circle @click="addStyleProperty">
              <el-icon>
                <Plus />
              </el-icon>
            </el-button>
          </div>
        </el-form-item>
      </div>

      <el-form-item label-position="top" label="样式列表">
        <el-table
          :data="selectedComponent.styles?.properties ? Object.keys(selectedComponent.styles.properties) : []"
          size="small">
          <el-table-column label="属性名">
            <template #default="scope">{{ scope.row }}</template>
          </el-table-column>
          <el-table-column label="属性值">
            <template #default="scope">
              <el-input v-model="selectedComponent.styles.properties[scope.row]" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="60" align="center">
            <template #default="scope">
              <el-button type="danger" link class="del-btn" @click="removeStyleProperty(scope.row)">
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
import { ref } from 'vue'
import { ElCollapseItem, ElIcon, ElFormItem, ElInput, ElSelect, ElOption, ElButton, ElTable, ElTableColumn } from 'element-plus'
import { Pointer, Plus, Delete } from '@element-plus/icons-vue'
import { COLLAPSE_NAMES } from '../constants'

const props = defineProps({
  selectedComponent: {
    type: Object,
    required: true
  },
  componentAttributeConfig: {
    type: Object,
    required: true
  },
  commonStyleOptions: {
    type: Array,
    default: () => []
  }
})

/**
 * 样式属性键
 */
const newStyleKey = ref('')

/**
 * 样式属性值
 */
const newStyleValue = ref('')

/**
 * 确保样式对象存在
 * @returns {Object} 样式对象
 */
const ensureStyles = () => {
  if (!props.selectedComponent.styles) {
    props.selectedComponent.styles = {
      className: props.selectedComponent.emKey || '',
      properties: {}
    }
  }
  return props.selectedComponent.styles
}

/**
 * 处理样式属性名变更，自动填入默认值
 * @param {string} val 选中的样式键
 */
const handleStyleKeyChange = (val) => {
  if (!val) return
  const option = props.commonStyleOptions.find(item => item.value === val)
  if (option && option.defaultValue) {
    newStyleValue.value = option.defaultValue
  }
}

/**
 * 添加样式属性
 */
const addStyleProperty = () => {
  const key = newStyleKey.value.trim()
  const val = newStyleValue.value.trim()
  if (!key || !val) return

  const styles = ensureStyles()
  if (!styles.properties) styles.properties = {}

  styles.properties[key] = val
  newStyleKey.value = ''
  newStyleValue.value = ''
}

/**
 * 移除样式属性
 * @param {string} key 样式键
 */
const removeStyleProperty = (key) => {
  const styles = ensureStyles()
  if (styles.properties && key in styles.properties) {
    delete styles.properties[key]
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

.del-btn {
  padding: 0 4px;
  margin-left: 4px;
  color: #f56c6c;
}
</style>
