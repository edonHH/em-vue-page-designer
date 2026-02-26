<template>
  <div>
    <el-button @click="openDialog" size="small" :type="hasData ? 'primary' : ''" :plain="hasData">
        {{ buttonLabel }} {{ hasData ? `(${dataLength})` : '' }}
    </el-button>
    <el-dialog v-model="dialogVisible" :title="title" width="700px" append-to-body>
      <div style="margin-bottom: 10px; display: flex; justify-content: flex-end;">
         <el-button @click="showImport = !showImport" type="info" plain link>
           {{ showImport ? '隐藏导入' : '批量导入' }}
         </el-button>
      </div>

      <!-- 导入区域 -->
      <div v-if="showImport" class="import-panel">
        <div class="import-header">
           <span>批量导入 JSON 对象</span>
           <el-button link type="primary" size="small" @click="fillExample">填入示例</el-button>
        </div>
        <el-input
          v-model="importJsonStr"
          :rows="4"
          type="textarea"
          placeholder="在此处粘贴 JSON 对象字符串，例如: {'key1':'value1'}"
        />
        <div class="import-actions">
           <el-button @click="showImport = false" size="small">关闭</el-button>
           <el-button type="primary" size="small" @click="handleImportJson">确认导入</el-button>
        </div>
      </div>
      
      <el-table :data="tableData" style="width: 100%" max-height="400" border>
        <!-- 属性名列 -->
        <el-table-column label="属性名" width="200">
          <template #default="scope">
            <!-- 如果有预设配置，提供下拉选择 -->
            <el-select
              v-if="config && config.length > 0"
              v-model="scope.row.key"
              filterable
              allow-create
              default-first-option
              placeholder="选择或输入属性名"
              @change="(val) => handleKeyChange(val, scope.row)"
            >
              <el-option
                v-for="item in config"
                :key="item.key"
                :label="item.label ? `${item.label} (${item.key})` : item.key"
                :value="item.key"
              />
            </el-select>
            <!-- 否则显示普通输入框 -->
            <el-input v-else v-model="scope.row.key" placeholder="属性名" />
          </template>
        </el-table-column>

        <!-- 属性值列 -->
        <el-table-column label="属性值">
          <template #default="scope">
            <!-- 根据 key 对应的配置渲染不同的编辑器 -->
            
            <!-- Array 类型 -->
            <div v-if="getConfig(scope.row.key)?.type === 'array'">
               <EmArrayEditor 
                  v-model="scope.row.value"
                  :columnsDef="getConfig(scope.row.key).itemConfig"
                  :mode="getConfig(scope.row.key).itemType === 'object' ? 'object' : 'simple'"
                  :button-label="'编辑数组'"
               />
            </div>

            <!-- Object 类型 (递归) -->
            <div v-else-if="getConfig(scope.row.key)?.type === 'object'">
               <EmObjectEditor
                  v-model="scope.row.value"
                  :config="getConfig(scope.row.key).properties"
                  button-label="编辑对象"
                  title="对象配置"
               />
            </div>

            <!-- Boolean 类型 -->
            <el-switch
               v-else-if="getConfig(scope.row.key)?.type === 'boolean'"
               v-model="scope.row.value"
            />

            <!-- Number 类型 -->
            <el-input-number
               v-else-if="getConfig(scope.row.key)?.type === 'number'"
               v-model="scope.row.value"
               style="width: 100%"
               :controls="false"
            />

            <!-- Select 类型 -->
            <el-select
               v-else-if="getConfig(scope.row.key)?.type === 'select'"
               v-model="scope.row.value"
               placeholder="请选择"
               style="width: 100%"
            >
               <el-option
                 v-for="opt in getConfig(scope.row.key).options || []"
                 :key="opt.value"
                 :label="opt.label"
                 :value="opt.value"
               />
            </el-select>

            <!-- Color 类型 -->
            <el-color-picker
               v-else-if="getConfig(scope.row.key)?.type === 'color'"
               v-model="scope.row.value"
               show-alpha
            />

            <!-- 默认文本输入 -->
            <el-input 
               v-else 
               v-model="scope.row.value" 
               placeholder="属性值" 
            />
          </template>
        </el-table-column>

        <el-table-column label="操作" width="80" align="center">
          <template #default="scope">
            <el-button type="danger" link @click="removeRow(scope.$index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 10px">
        <el-button @click="addRow" type="primary" plain>新增属性</el-button>
      </div>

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
import { ref, computed } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import EmArrayEditor from './EmArrayEditor.vue'
// 递归组件自引用，在 script setup 中通常可以直接使用文件名，但为了稳健性建议显式导入
// 注意：如果构建工具支持，可以省略此行。如果报错，需要检查组件命名。
// 这里假设 EmObjectEditor.vue 就是当前文件
import EmObjectEditor from './EmObjectEditor.vue'

const props = defineProps({
  modelValue: {
    type: [Object, String],
    default: () => ({})
  },
  // 属性配置 Schema
  // [{ key: 'name', label: '姓名', type: 'string' }, ...]
  config: {
    type: Array,
    default: () => []
  },
  buttonLabel: {
    type: String,
    default: '设置对象'
  },
  title: {
    type: String,
    default: '对象配置'
  }
})

const emit = defineEmits(['update:modelValue'])

const dialogVisible = ref(false)
const tableData = ref([])
const showImport = ref(false)
const importJsonStr = ref('')

// 计算数据长度
const dataLength = computed(() => {
  const val = props.modelValue
  if (val && typeof val === 'object') return Object.keys(val).length
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val)
      if (parsed && typeof parsed === 'object') return Object.keys(parsed).length
    } catch (e) { return 0 }
  }
  return 0
})
const hasData = computed(() => dataLength.value > 0)

/**
 * 获取指定 Key 的配置项
 * @param {string} key 
 */
const getConfig = (key) => {
  return props.config.find(c => c.key === key)
}

/**
 * 当 Key 改变时，处理默认值或类型重置
 * @param {string} newKey 
 * @param {object} row 
 */
const handleKeyChange = (newKey, row) => {
  const conf = getConfig(newKey)
  if (conf) {
    // 如果切换到了特定类型的 Key，可能需要重置 value 的类型
    // 例如从 string 切换到 boolean，value 应该是 false 而不是 ""
    if (conf.type === 'boolean' && typeof row.value !== 'boolean') {
      row.value = false
    } else if (conf.type === 'number' && typeof row.value !== 'number') {
      row.value = 0
    } else if (conf.type === 'array' && !Array.isArray(row.value)) {
      row.value = []
    } else if (conf.type === 'object' && typeof row.value !== 'object') {
      row.value = {}
    }
  }
}

/**
 * 打开对话框，初始化数据
 */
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

  // 将对象转换为数组格式，注意保持值的原始类型
  const currentData = Object.entries(data).map(([key, value]) => ({
    key,
    value: value // 直接使用原始值，不再强制转为 String
  }))

  // 如果有配置，确保配置中的 key 都存在
  if (props.config && props.config.length > 0) {
    const existingKeys = new Set(currentData.map(item => item.key))
    props.config.forEach(conf => {
      if (!existingKeys.has(conf.key)) {
        // 根据类型设置默认值
        let defaultValue = ''
        if (conf.default !== undefined) {
          defaultValue = conf.default
        } else {
          switch (conf.type) {
            case 'boolean': defaultValue = false; break;
            case 'number': defaultValue = 0; break;
            case 'array': defaultValue = []; break;
            case 'object': defaultValue = {}; break;
            default: defaultValue = '';
          }
        }
        currentData.push({ key: conf.key, value: defaultValue })
      }
    })
  }

  tableData.value = currentData
  
  dialogVisible.value = true
}

/**
 * 填入导入示例
 */
const fillExample = () => {
  importJsonStr.value = JSON.stringify({ key1: 'value1', key2: 'value2' }, null, 2)
}

/**
 * 处理 JSON 导入
 */
const handleImportJson = () => {
  if (!importJsonStr.value.trim()) {
    return
  }

  try {
    let parsedData = JSON.parse(importJsonStr.value)
    
    if (typeof parsedData !== 'object' || parsedData === null || Array.isArray(parsedData)) {
       throw new Error('导入的内容不是有效的 JSON 对象')
    }

    // 合并数据
    const existingKeys = new Set(tableData.value.map(item => item.key))
    const newEntries = []

    Object.entries(parsedData).forEach(([key, value]) => {
        // 如果已存在该 Key，可以选择覆盖或跳过，这里我们选择覆盖（通过更新 tableData）
        // 但为了简单，如果 key 已存在，我们先不添加新行，而是更新值？
        // 或者简单点：如果 Key 已存在，更新值；不存在，添加新行
        const existingRow = tableData.value.find(item => item.key === key)
        if (existingRow) {
            existingRow.value = value
        } else {
            newEntries.push({ key, value })
        }
    })

    tableData.value.push(...newEntries)
    
    importJsonStr.value = ''
    ElMessage.success(`成功导入/更新 ${Object.keys(parsedData).length} 个属性`)

  } catch (e) {
    ElMessageBox.alert('JSON 解析失败，请检查格式是否正确。\n示例: {"key":"value"}', '导入失败', {
       confirmButtonText: '确定',
       type: 'error'
    })
  }
}

/**
 * 新增一行
 */
const addRow = () => {
  tableData.value.push({ key: '', value: '' })
}

/**
 * 删除一行
 * @param {number} index 
 */
const removeRow = (index) => {
  tableData.value.splice(index, 1)
}

/**
 * 确认保存
 */
const confirm = () => {
  const result = {}
  tableData.value.forEach(item => {
    if (item.key) {
      const conf = getConfig(item.key)
      let val = item.value
      
      if (conf) {
        // 如果有配置，直接使用值（假设输入控件已经保证了类型）
        // 对于 select 且没有 option 匹配的情况，可能需要注意，但通常还是保留值
        result[item.key] = val
      } else {
        // 对于没有配置的属性，尝试自动推断类型（兼容旧逻辑）
        // 仅当值为字符串时尝试转换
        if (typeof val === 'string') {
            if (val === 'true') val = true
            else if (val === 'false') val = false
            else if (!isNaN(Number(val)) && val.trim() !== '') val = Number(val)
        }
        result[item.key] = val
      }
    }
  })
  emit('update:modelValue', result)
  dialogVisible.value = false
}
</script>

<style scoped>
.import-panel {
  margin-bottom: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}
.import-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
  font-weight: bold;
}
.import-actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
