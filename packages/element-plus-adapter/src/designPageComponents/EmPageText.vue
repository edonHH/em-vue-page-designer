<template>
  <span class="em-page-text">
    {{ currentComponent.important?.text || currentComponent.text || '纯文本内容' }}
  </span>
</template>

<script setup>
const props = defineProps({
  currentComponent: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.em-page-text {
  width: 100%;
  min-height: 20px;
  word-break: break-all;
}
</style>
