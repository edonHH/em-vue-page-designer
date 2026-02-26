<template>
  <el-form-item >
    <template #label>
      <span class="attr-label">
       
        {{ attrConfig.title+`(${attrName})` || attrName }}
        <el-tooltip v-if="attrConfig.description" :content="attrConfig.description" placement="top">
          <el-icon class="info-icon">
            <InfoFilled />
          </el-icon>
        </el-tooltip>
      </span>
    </template>
    <div class="attr-content-row">
      <div class="attr-input-wrapper">
        <!-- 引用变量 -->
        <EmDataSelector v-if="currentType === 'reference'" :model-value="modelValue"
          @update:model-value="emitUpdate" :data="rootConfig.script?.data || {}" :scope-data="scopeData"
          :data-type="attrConfig.dataType" />

        <!-- 静态值 或 新建变量 -->
        <template v-else>
          <div class="attr-value-container" :class="{ 'has-error': !!errorMessage }">
            <div v-if="currentType === 'new'" class="new-var-indicator">
              <el-tooltip :content="`自动生成的变量: ${modelValue}`" placement="top">
                <div class="var-info">
                  <span class="var-name">{{ modelValue }}</span>
                </div>
              </el-tooltip>
            </div>
            <component :is="editorComponent" :model-value="displayValue"
              @update:model-value="handleValueUpdate" v-bind="attrConfig.attributes" class="attr-component" />

            <div v-if="errorMessage" class="error-text">{{ errorMessage }}</div>
          </div>
        </template>
      </div>
      <div class="attr-actions">
        <el-popover placement="bottom" :width="240" trigger="click" v-model:visible="popoverVisible">
          <template #reference>
            <el-button type="primary" link class="setting-btn">
              <el-icon>
                <Setting />
              </el-icon>
            </el-button>
          </template>

          <el-form label-width="80px" size="small">
            <el-form-item label="设置类型">
              <el-select :model-value="currentType" @update:model-value="handleTypeChange">
                <el-option v-for="opt in valueTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="双向绑定" v-if="['new', 'reference'].includes(currentType)">
              <el-switch :model-value="isModelValue" @update:model-value="handleModelValueChange" />
            </el-form-item>
          </el-form>
        </el-popover>
        <el-button type="danger" link class="del-btn" @click="$emit('remove')">
          <el-icon>
            <Delete />
          </el-icon>
        </el-button>
      </div>
    </div>
  </el-form-item>
</template>

<script setup>
import { computed, ref } from 'vue'
import { InfoFilled, Setting, Delete } from '@element-plus/icons-vue'
import EmDataSelector from './components/EmDataSelector.vue'
import _ from 'lodash'
import { usePageDesigner } from './composables/usePageDesigner'

const props = defineProps({
  modelValue: {
    type: [String, Number, Boolean, Array, Object],
    default: undefined
  },
  attrName: {
    type: String,
    required: true
  },
  selectedComponent: {
    type: Object,
    required: true
  },
  attrConfig: {
    type: Object,
    default: () => ({})
  },
  rootConfig: {
    type: Object,
    default: () => ({ script: { data: {}, methods: {} } })
  },
  scopeData: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'remove'])

const { propertyPanelComponentMap, validationErrors } = usePageDesigner()
const popoverVisible = ref(false)

const valueTypeOptions = [
  { label: '静态', value: 'static' },
  { label: '新建变量', value: 'new' },
  { label: '引用变量', value: 'reference' }
]

// 获取当前属性的设置（类型、双向绑定等）
const attributeSettings = computed(() => {
  if (!props.selectedComponent.attributeSettings) {
    props.selectedComponent.attributeSettings = {}
  }
  if (!props.selectedComponent.attributeSettings[props.attrName]) {
    props.selectedComponent.attributeSettings[props.attrName] = {}
  }
  return props.selectedComponent.attributeSettings[props.attrName]
})

// 当前类型
const currentType = computed(() => attributeSettings.value.type || 'static')

// 是否双向绑定
const isModelValue = computed(() => !!attributeSettings.value.isModelValue)

// 获取编辑器组件
const editorComponent = computed(() => {
  const settingType = props.attrConfig.settingType
  const map = propertyPanelComponentMap.value || propertyPanelComponentMap
  if (map && settingType && map[settingType]) {
    return map[settingType]
  }
  return settingType || 'div'
})

// 显示值（Static模式直接显示，New模式显示变量对应的值）
const displayValue = computed(() => {
  if (currentType.value === 'new') {
    const varName = props.modelValue
    if (varName && props.rootConfig.script?.data) {
      return props.rootConfig.script.data[varName]
    }
    return undefined
  }
  return props.modelValue
})

// 错误信息
const errorMessage = computed(() => {
  return validationErrors.value?.[props.selectedComponent.id]?.[props.attrName]
})

// 更新属性值
const emitUpdate = (val) => {
  emit('update:modelValue', val)
}

// 处理值更新（Static模式直接更新，New模式更新脚本数据）
const handleValueUpdate = (val) => {
  if (currentType.value === 'new') {
    const varName = props.modelValue
    if (varName) {
      if (!props.rootConfig.script) props.rootConfig.script = {}
      if (!props.rootConfig.script.data) props.rootConfig.script.data = {}
      props.rootConfig.script.data[varName] = val
    }
  } else {
    emitUpdate(val)
  }
}

// 生成变量名
const getVariableName = (component, attrName) => {
  return (component.emKey || component.id) + _.upperFirst(attrName)
}

// 处理类型切换
const handleTypeChange = (newType) => {
  const previousType = currentType.value
  
  // 1. 如果类型没变，不做处理
  if (previousType === newType) return

  // 2. 更新类型设置
  attributeSettings.value.type = newType

  // 3. 处理数据迁移和清理逻辑
  
  // 情况A: 切换到“新建变量”
    if (newType === 'new') {
      let val = props.modelValue
      // 如果之前是引用变量，切到新建变量时，默认值应为空或初始值，而不是变量名
      if (previousType === 'reference') {
        val = props.attrConfig.default
      }
      
      // 确保有值，根据 dataType 或 settingType 初始化
      if (val === undefined || val === null) {
        const types = props.attrConfig.dataType || []
        const settingType = props.attrConfig.settingType

        if (types.includes('array') || settingType === 'EmArrayEditor') {
          val = []
        } else if (types.includes('object') || settingType === 'EmObjectEditor') {
          val = {}
        } else if (types.includes('boolean') || settingType === 'el-switch') {
          val = false
        } else if (types.includes('number') || settingType === 'el-input-number') {
          val = 0
        } else {
          val = ''
        }
      }

    // 生成变量名
    const varName = getVariableName(props.selectedComponent, props.attrName)
    
    // 写入 script.data
    if (!props.rootConfig.script) props.rootConfig.script = {}
    if (!props.rootConfig.script.data) props.rootConfig.script.data = {}
    
    // 如果变量名已存在（可能之前切出去过），直接复用或覆盖？
    // 这里选择覆盖，保证值为当前面板的值
    props.rootConfig.script.data[varName] = val
    
    // 更新属性值为变量名
    emitUpdate(varName)
  }
  
  // 情况B: 从“新建变量”切出
  else if (previousType === 'new') {
    const varName = props.modelValue
    let currentVarValue = undefined
    
    if (varName && props.rootConfig.script?.data && varName in props.rootConfig.script.data) {
      currentVarValue = props.rootConfig.script.data[varName]
      // 清理变量
      delete props.rootConfig.script.data[varName]
    }
    
    if (newType === 'static') {
      // 如果切回静态，将变量的值回填（如果存在）
      if (currentVarValue !== undefined) {
        emitUpdate(currentVarValue)
      } else {
         // 否则恢复默认或置空
         emitUpdate(props.attrConfig.default)
      }
    } else if (newType === 'reference') {
      // 如果切到引用，清空值等待选择
      emitUpdate(undefined)
    }
  }
  
  // 情况C: 引用 <-> 静态
  else {
    if (newType === 'reference') {
      // 切到引用，清空
      emitUpdate(undefined)
    } else {
      // 切回静态，恢复默认
       emitUpdate(props.attrConfig.default)
    }
  }
  
  // 关闭弹窗
  popoverVisible.value = false
}

// 处理双向绑定开关
const handleModelValueChange = (val) => {
  attributeSettings.value.isModelValue = val
  if (val && currentType.value === 'new') {
     // 确保变量名存在（通常已经在new模式下了）
     // 可以在这里触发一次同步，虽然通常不需要
  }
}

</script>

<style scoped>
.attr-label {
  display: inline-flex;
  align-items: center;
  color: #606266;
}

.info-icon {
  margin-left: 4px;
  color: #909399;
  cursor: help;
}

.attr-content-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
}

.attr-input-wrapper {
  flex: 1;
  min-width: 0;
}

.attr-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.attr-value-container {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.has-error :deep(.el-input__wrapper),
.has-error :deep(.el-textarea__inner) {
  box-shadow: 0 0 0 1px var(--el-color-danger) inset;
}

.error-text {
  font-size: 12px;
  color: var(--el-color-danger);
  line-height: 1.2;
}

.new-var-indicator {
  margin-bottom: 4px;
}

.var-info {
  display: inline-flex;
  padding: 2px 6px;
  background-color: var(--el-color-primary-light-9);
  border-radius: 4px;
  font-size: 12px;
  color: var(--el-color-primary);
  border: 1px solid var(--el-color-primary-light-8);
}

.setting-btn {
  color: #909399;
}

.setting-btn:hover {
  color: var(--el-color-primary);
}

.del-btn {
  color: #f56c6c;
  margin-left: 0 !important;
}
</style>
