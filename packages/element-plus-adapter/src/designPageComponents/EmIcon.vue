<template>
  <el-icon :size="size" :color="color">
    <component v-if="icon" :is="icon" />
  </el-icon>
</template>

<script setup>
defineProps({
  icon: String,
  size: [Number, String],
  color: String
})
</script>
