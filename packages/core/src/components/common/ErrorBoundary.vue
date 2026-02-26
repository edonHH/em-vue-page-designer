<template>
  <slot v-if="!error" />
  <div v-else class="error-boundary">
    <div class="error-content">
      <el-icon class="error-icon"><WarningFilled /></el-icon>
      <h3>组件渲染错误</h3>
      <p class="error-message">{{ errorMessage }}</p>
      <el-button type="primary" size="small" @click="resetError">重试</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onErrorCaptured } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'

const error = ref(false)
const errorMessage = ref('')

onErrorCaptured((err) => {
  error.value = true
  errorMessage.value = err.message || '未知错误'
  console.error('ErrorBoundary captured:', err)
  return false
})

const resetError = () => {
  error.value = false
  errorMessage.value = ''
}
</script>

<style scoped>
.error-boundary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 20px;
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
}

.error-content {
  text-align: center;
}

.error-icon {
  font-size: 48px;
  color: #f56c6c;
  margin-bottom: 16px;
}

.error-content h3 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 16px;
}

.error-message {
  margin: 0 0 16px 0;
  color: #909399;
  font-size: 14px;
  max-width: 400px;
  word-break: break-all;
}
</style>
