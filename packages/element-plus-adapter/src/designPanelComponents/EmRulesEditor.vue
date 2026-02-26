<template>
  <div>
    <el-button @click="openDialog" size="small">设置校验规则</el-button>
    <el-dialog v-model="dialogVisible" title="表单校验规则配置" width="800px" append-to-body>
      <div style="margin-bottom: 10px;">
        <el-alert title="注意：校验规则是基于字段名(prop)绑定的，请确保表单项已设置 prop 属性。" type="info" show-icon :closable="false" style="margin-bottom: 10px;" />
        <el-button @click="addFieldRule" type="primary" plain>新增字段规则</el-button>
      </div>
      
      <el-collapse v-model="activeNames" accordion>
        <el-collapse-item v-for="(rules, fieldName, index) in rulesData" :key="fieldName" :name="fieldName">
          <template #title>
             <div class="rule-header">
                <strong>{{ fieldName }}</strong>
                <span class="rule-count">({{ rules.length }} 条规则)</span>
                <el-button type="danger" link @click.stop="removeField(fieldName)" size="small">删除字段</el-button>
             </div>
          </template>
          
          <div class="rules-list">
             <el-table :data="rules" style="width: 100%" border size="small">
                <el-table-column label="必填" width="60" align="center">
                    <template #default="scope">
                        <el-checkbox v-model="scope.row.required" />
                    </template>
                </el-table-column>
                <el-table-column label="触发方式" width="120">
                    <template #default="scope">
                        <el-select v-model="scope.row.trigger" placeholder="请选择">
                            <el-option label="失焦 (blur)" value="blur" />
                            <el-option label="变更 (change)" value="change" />
                        </el-select>
                    </template>
                </el-table-column>
                 <el-table-column label="错误提示" min-width="150">
                    <template #default="scope">
                        <el-input v-model="scope.row.message" placeholder="请输入错误提示" />
                    </template>
                </el-table-column>
                 <el-table-column label="类型" width="100">
                    <template #default="scope">
                        <el-select v-model="scope.row.type" placeholder="默认string" clearable>
                             <el-option label="字符串" value="string" />
                             <el-option label="数字" value="number" />
                             <el-option label="布尔" value="boolean" />
                             <el-option label="数组" value="array" />
                             <el-option label="对象" value="object" />
                             <el-option label="日期" value="date" />
                             <el-option label="URL" value="url" />
                             <el-option label="邮箱" value="email" />
                        </el-select>
                    </template>
                </el-table-column>
                <el-table-column label="正则/其他" min-width="150">
                     <template #default="scope">
                        <!-- 简单处理，只提供正则输入 -->
                        <el-input v-model="scope.row.pattern" placeholder="正则字符串 (可选)" />
                    </template>
                </el-table-column>
                 <el-table-column label="操作" width="60" align="center">
                    <template #default="scope">
                         <el-button type="danger" link @click="removeRule(fieldName, scope.$index)">
                            <el-icon><Close /></el-icon>
                         </el-button>
                    </template>
                </el-table-column>
             </el-table>
             <div style="margin-top: 5px;">
                 <el-button size="small" type="primary" link @click="addRule(fieldName)">+ 添加规则</el-button>
             </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: [Object, String],
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue'])

const dialogVisible = ref(false)
const rulesData = ref({})
const activeNames = ref([])

const openDialog = () => {
  let data = props.modelValue
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (e) {
      data = {}
    }
  }
  
  if (!data || typeof data !== 'object') {
    data = {}
  }
  
  // 深拷贝数据
  rulesData.value = JSON.parse(JSON.stringify(data))
  activeNames.value = Object.keys(rulesData.value)[0] || ''
  dialogVisible.value = true
}

const addFieldRule = () => {
  ElMessageBox.prompt('请输入字段名 (prop)', '新增字段规则', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/,
    inputErrorMessage: '字段名格式不正确'
  }).then(({ value }) => {
    if (value && !(value in rulesData.value)) {
      rulesData.value[value] = [
          { required: true, message: '该项不能为空', trigger: 'blur' }
      ]
      activeNames.value = value
    } else if (value in rulesData.value) {
        ElMessage.warning('该字段规则已存在')
    }
  }).catch(() => {})
}

const removeField = (fieldName) => {
    delete rulesData.value[fieldName]
}

const addRule = (fieldName) => {
    rulesData.value[fieldName].push({ required: false, message: '', trigger: 'blur' })
}

const removeRule = (fieldName, index) => {
    rulesData.value[fieldName].splice(index, 1)
}

const confirm = () => {
  // 清理 pattern 属性，如果是空字符串则移除，如果不是则尝试转为正则对象（但在JSON里只能是字符串）
  // 这里我们保存为字符串，实际使用时需要 eval 或者 new RegExp
  // 为了生成代码方便，我们这里假设用户输入的是正则的字符串形式，生成代码时需要特别处理
  // 或者生成的 rules 对象直接就是包含正则字符串，由业务代码去解析
  
  // 实际上 Element Plus 的 rules pattern 可以是正则表达式对象。
  // 但我们这里保存的是 JSON 配置。
  // 策略：保存字符串。在生成代码时，如果检测到 pattern 字段，可能需要特殊处理变成 /pattern/ 形式
  // 或者，我们在 EmRulesEditor 仅仅负责生成 JSON 对象。
  
  const result = {}
  for (const key in rulesData.value) {
      if (rulesData.value[key].length > 0) {
          result[key] = rulesData.value[key].map(rule => {
              const r = { ...rule }
              if (!r.pattern) delete r.pattern
              if (!r.type) delete r.type
              return r
          })
      }
  }
  
  emit('update:modelValue', result)
  dialogVisible.value = false
}
</script>

<style scoped>
.rule-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding-right: 10px;
}
.rule-count {
    font-size: 12px;
    color: #909399;
    margin-left: 10px;
    flex: 1;
}
.rules-list {
    padding: 10px;
}
</style>
