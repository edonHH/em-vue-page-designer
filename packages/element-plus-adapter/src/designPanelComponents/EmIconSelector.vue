<template>
  <el-select
    :model-value="modelValue"
    filterable
    clearable
    placeholder="请选择图标"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-option
      v-for="name in iconNames"
      :key="name"
      :label="name"
      :value="name"
    >
      <span style="float: left">{{ name }}</span>
      <span style="float: right; color: #8492a6; font-size: 13px; display: flex; align-items: center; height: 100%;">
        <el-icon><component :is="name" /></el-icon>
      </span>
    </el-option>
  </el-select>
</template>

<script setup>
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

defineProps({
  modelValue: String
})

const emit = defineEmits(['update:modelValue'])

const iconNames = Object.keys(ElementPlusIconsVue)
</script>
