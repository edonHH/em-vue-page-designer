<template>
  <el-form :model="modelValue" label-width="auto">
    <el-form-item v-for="(item, index) in items" :key="index" :label="item.label">
      <component :is="item.settingType" v-model="modelValue[item.key]" v-bind="item.attributes" />
    </el-form-item>
  </el-form>
</template>
<script setup>
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  selectedComponent: {
    type: Object,
    default: () => ({}),
  },
  items: {
    type: Array,
    default: () => [],
  },
});
</script>
<style scoped>
.el-form-item .el-form-item {
  margin-bottom: 18px;
}
</style>

