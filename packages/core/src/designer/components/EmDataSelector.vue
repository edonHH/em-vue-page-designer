<template>
  <el-cascader :model-value="cascaderValue" @update:model-value="handleChange" :options="options"
    :props="{ checkStrictly: true, expandTrigger: 'hover', emitPath: true }" placeholder="选择变量" size="small" clearable
    filterable style="width: 100%" />
  <div style="font-size: 12px; color: #909399; margin-top: 4px;">
    {{ scopeData && scopeData.length > 0 ? `插槽参数: ${scopeData.map(s => s.key).join(', ')}` : '无插槽参数' }}
    <span style="margin-left: 8px;">全局数据: {{ normalizedData ? normalizedData.length : 0 }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Array], // 支持路径数组或点号分隔字符串
    default: ''
  },
  data: {
    type: [Array, Object],
    default: () => []
  },
  dataType: {
    type: Array,
    default: () => [] // e.g. ['array', 'object']
  },
  disableArrayPaths: {
    type: Boolean,
    default: false
  },
  scopeData: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

// 处理 modelValue：如果是字符串 "a.b"，转为 ["a", "b"]
const cascaderValue = computed(() => {
  if (Array.isArray(props.modelValue)) return props.modelValue
  if (!props.modelValue) return []
  return props.modelValue.split('.')
})

// 辅助：获取值的类型
const getValueType = (val) => {
  if (Array.isArray(val)) return 'array'
  if (val === null) return 'null'
  if (typeof val === 'object') return 'object'
  return typeof val
}

// 辅助：对象转 Schema
const objectToSchema = (obj) => {
  if (!obj || typeof obj !== 'object') return []
  return Object.keys(obj).map(key => {
    const val = obj[key]
    const type = getValueType(val)
    const item = {
      key: key,
      label: key,
      type: type
    }
    if (type === 'object' && val !== null) {
      item.children = objectToSchema(val)
    }
    return item
  })
}

// 标准化数据源（兼容 Schema Array 和 Value Object）
const normalizedData = computed(() => {
  if (Array.isArray(props.data)) {
    return props.data
  }
  if (typeof props.data === 'object' && props.data !== null) {
    return objectToSchema(props.data)
  }
  return []
})

// 构建路径-类型映射表
const buildPathTypeMap = (items, prefix = '', map = {}) => {
  if (!Array.isArray(items)) return map
  items.forEach(item => {
    const path = prefix ? `${prefix}.${item.key}` : item.key
    map[path] = item.type
    if (item.children) {
      buildPathTypeMap(item.children, path, map)
    }
  })
  return map
}

const typeMap = computed(() => {
  const map = {}
  if (props.scopeData) buildPathTypeMap(props.scopeData, '', map)
  if (normalizedData.value) buildPathTypeMap(normalizedData.value, '', map)
  return map
})

// 构建 Cascader 选项树
const buildDataTree = (schema) => {
  if (!Array.isArray(schema)) return []

  return schema.map(item => {
    const node = {
      value: item.key,
      label: item.label || item.key
    }

    // 类型校验与禁用
    if (props.dataType && props.dataType.length > 0) {
      if (!props.dataType.includes(item.type)) {
        node.disabled = true
      }
    }

    if (props.disableArrayPaths && item.type === 'array') {
      // 数组截断
    } else if (item.children && item.children.length > 0) {
      const children = buildDataTree(item.children)
      if (children.length > 0) {
        node.children = children
      }
    }

    return node
  })
}

const options = computed(() => {
  let list = []
  if (Array.isArray(props.scopeData) && props.scopeData.length > 0) {
    list = list.concat(buildDataTree(props.scopeData))
  }
  if (normalizedData.value) {
    list = list.concat(buildDataTree(normalizedData.value))
  }
  return list
})

const handleChange = (val) => {
  // val 是路径数组，例如 ['form', 'options']
  if (!val || val.length === 0) {
    emit('update:modelValue', undefined)
    return
  }

  // 1. 校验类型
  const pathKey = val.join('.')
  if (props.dataType && props.dataType.length > 0) {
    const type = typeMap.value[pathKey]
    // 如果找到了类型且类型不符，则拦截
    // 注意：如果是 scopeData，可能在 normalizedData 里没有，但在 typeMap 里应该有
    if (type && !props.dataType.includes(type)) {
      // 恢复原值
      // 由于 modelValue 可能是字符串，我们需要转回字符串
      // 但这里我们只 emit undefined 或者不 emit 即可阻止变更？
      // el-cascader 内部状态已经变了，需要强制刷回 modelValue
      // 简单处理：emit 当前的 props.modelValue
      emit('update:modelValue', props.modelValue)
      return
    }
  }

  // 2. 发出变更 (总是转为点号分隔字符串，保持与 modelValue 格式一致)
  // 如果调用者需要数组，可以在外层转。但根据 PropertyPanel 逻辑，这里通常是变量名（字符串）。
  // 如果是嵌套变量，用点号分隔是合理的。
  emit('update:modelValue', pathKey)
}
</script>
