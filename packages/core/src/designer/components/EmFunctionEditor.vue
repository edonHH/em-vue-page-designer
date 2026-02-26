<template>
  <el-dialog
    v-model="visible"
    title="函数编辑器"
    width="800px"
    :close-on-click-modal="false"
    append-to-body
    destroy-on-close
  >
    <el-form :model="formData" label-width="80px" ref="formRef" :rules="rules">
      <el-form-item label="函数名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入函数名称" />
      </el-form-item>
      <el-form-item label="函数注释" prop="description">
        <el-input v-model="formData.description" placeholder="请输入函数注释" />
      </el-form-item>
      <el-form-item label="参数" prop="params">
        <el-select
          v-model="formData.params"
          multiple
          filterable
          allow-create
          default-first-option
          placeholder="请输入参数并回车 (如 event, row)"
          style="width: 100%"
        >
        </el-select>
      </el-form-item>
      <el-form-item label="函数内容" prop="body">
        <div style="height: 400px; width: 100%; border: 1px solid #dcdfe6">
           <CodeEditor v-model="formData.body" language="javascript" height="100%" />
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, reactive } from 'vue'
import CodeEditor from '../../components/common/CodeEditor.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  initialData: {
    type: Object,
    default: () => ({
      name: '',
      description: '',
      params: [],
      body: ''
    })
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const formRef = ref(null)
const formData = reactive({
  name: '',
  description: '',
  params: [],
  body: ''
})

const rules = {
  name: [
    { required: true, message: '请输入函数名称', trigger: 'blur' },
    { pattern: /^[a-zA-Z_$][a-zA-Z0-9_$]*$/, message: '函数名必须是合法的标识符', trigger: 'blur' }
  ],
  body: [
    { required: true, message: '请输入函数内容', trigger: 'blur' }
  ]
}

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      formData.name = props.initialData.name || ''
      formData.description = props.initialData.description || ''
      formData.params = Array.isArray(props.initialData.params) ? [...props.initialData.params] : []
      formData.body = props.initialData.body || ''
    }
  }
)

const handleConfirm = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      emit('confirm', { ...formData })
      visible.value = false
    }
  })
}
</script>

<style scoped>
:deep(.el-dialog__body) {
  padding-top: 10px;
  padding-bottom: 10px;
}
</style>
