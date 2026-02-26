<template>
  <div>
    <el-button @click="openDialog" size="small" :type="hasData ? 'primary' : ''" :plain="hasData">
        {{ buttonLabel }} {{ hasData ? `(${dataLength})` : '' }}
    </el-button>
    <el-dialog v-model="dialogVisible" title="数组配置" width="800px" append-to-body>
      <div style="margin-bottom: 10px; display: flex; gap: 10px;">
        <el-button @click="addItem" type="primary" plain>新增项</el-button>
        <!-- 只有在非固定列模式下才显示新增列按钮 -->
        <el-button @click="addColumn" v-if="isObjectArray && !hasFixedColumns" type="success" plain>新增列</el-button>
        <!-- 只有在非固定列模式下才允许切换模式 -->
        <el-button @click="toggleMode" v-if="!hasFixedColumns" type="warning" plain link>
            切换模式 ({{ isObjectArray ? '对象数组' : '简单数组' }})
        </el-button>
        <!-- 导入按钮 -->
        <el-button v-if="isObjectArray" @click="showImport = !showImport" type="info" plain link>
           {{ showImport ? '隐藏导入' : '批量导入' }}
        </el-button>
      </div>
      
      <!-- 导入区域 -->
      <div v-if="showImport" class="import-panel">
        <div class="import-header">
           <span>批量导入 JSON 数据</span>
           <el-button link type="primary" size="small" @click="fillExample">填入示例</el-button>
        </div>
        <el-input
          v-model="importJsonStr"
          :rows="4"
          type="textarea"
          placeholder="在此处粘贴 JSON 数组字符串，例如: [{'value':'1', 'label':'选项1'}]"
        />
        <div class="import-actions">
           <el-button @click="showImport = false" size="small">关闭</el-button>
           <el-button type="primary" size="small" @click="handleImportJson">确认导入</el-button>
        </div>
      </div>
      
      <el-table :data="tableData" style="width: 100%" border max-height="400">
        <el-table-column type="index" label="#" width="50" align="center" />
        
        <!-- 如果是对象数组 -->
        <template v-if="isObjectArray">
           <!-- 如果有预定义列 -->
           <template v-if="hasFixedColumns">
              <el-table-column v-for="colDef in columnsDef" :key="colDef.prop" :label="colDef.label ? `${colDef.label} (${colDef.prop})` : colDef.prop" :prop="colDef.prop" :width="colDef.width">
                <template #default="scope">
                   <!-- Boolean 类型 -->
                   <el-switch v-if="colDef.type === 'boolean'" v-model="scope.row[colDef.prop]" />
                   
                   <!-- Number 类型 -->
                   <el-input-number v-else-if="colDef.type === 'number'" v-model="scope.row[colDef.prop]" :controls="false" style="width: 100%" />
                   
                   <!-- Select 类型 -->
                   <el-select v-else-if="colDef.type === 'select'" v-model="scope.row[colDef.prop]" placeholder="请选择" style="width: 100%">
                        <el-option v-for="opt in colDef.options" :key="opt.value" :label="opt.label" :value="opt.value" />
                   </el-select>

                   <!-- Array 类型 (递归) -->
                   <div v-else-if="colDef.type === 'array'">
                        <EmArrayEditor 
                            v-model="scope.row[colDef.prop]" 
                            :columnsDef="colDef.itemConfig"
                            :mode="colDef.itemType === 'object' ? 'object' : 'simple'"
                            :button-label="colDef.label || '编辑数组'"
                        />
                   </div>

                   <!-- Object 类型 -->
                   <div v-else-if="colDef.type === 'object'">
                        <EmObjectEditor
                            v-model="scope.row[colDef.prop]"
                            :config="colDef.properties"
                            :button-label="colDef.label || '编辑对象'"
                            :title="colDef.label || '对象配置'"
                        />
                   </div>

                   <!-- 默认 String 类型 -->
                   <el-input v-else v-model="scope.row[colDef.prop]" placeholder="请输入值" />
                </template>
              </el-table-column>
           </template>
           <!-- 否则使用动态列 -->
           <template v-else>
              <el-table-column v-for="col in columns" :key="col" :label="col">
                <template #header>
                  <div class="column-header">
                     <span>{{ col }}</span>
                     <el-button v-if="!fixedColumns.includes(col)" type="danger" link size="small" @click="removeColumn(col)">
                        <el-icon><Close /></el-icon>
                     </el-button>
                  </div>
                </template>
                <template #default="scope">
                  <el-input v-model="scope.row[col]" placeholder="请输入值" />
                </template>
              </el-table-column>
           </template>
        </template>
        
        <!-- 如果是简单数组 -->
        <template v-else>
           <el-table-column label="值">
            <template #default="scope">
              <el-input v-model="scope.row.value" placeholder="请输入值" />
            </template>
          </el-table-column>
        </template>

        <el-table-column label="操作" width="80" align="center" fixed="right">
          <template #default="scope">
            <el-button type="danger" link @click="removeItem(scope.$index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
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
import { ref, computed, defineAsyncComponent } from 'vue'
import { ElMessageBox, ElIcon, ElMessage } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

// 异步引入组件以处理循环依赖
const EmObjectEditor = defineAsyncComponent(() => import('./EmObjectEditor.vue'))
// EmArrayEditor 不需要显式引入自己，Vue SFC 自动支持自引用
// const EmArrayEditor = defineAsyncComponent(() => import('./EmArrayEditor.vue'))

const props = defineProps({
  modelValue: {
    type: [Array, String],
    default: () => []
  },
  // 预定义的列配置：[{ prop: 'name', label: '姓名', default: '' }]
  columnsDef: {
    type: Array,
    default: () => []
  },
  // 模式：auto (自动推断), simple (简单数组), object (对象数组)
  mode: {
    type: String,
    default: 'auto'
  },
  buttonLabel: {
    type: String,
    default: '设置数组'
  }
})

const emit = defineEmits(['update:modelValue'])

const dialogVisible = ref(false)
const tableData = ref([])

// 计算当前是否有数据以及数据长度
const dataLength = computed(() => {
  const val = props.modelValue
  if (Array.isArray(val)) return val.length
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val)
      if (Array.isArray(parsed)) return parsed.length
    } catch (e) { return 0 }
  }
  return 0
})
const hasData = computed(() => dataLength.value > 0)

const columns = ref([]) // 动态列名列表
const isObjectArray = ref(true) // 当前是否为对象数组模式
const fixedColumns = ['label', 'value'] // 默认保留的列
const importJsonStr = ref('') // 导入的 JSON 字符串
const showImport = ref(false) // 是否显示导入面板

/**
 * 填入导入示例
 */
const fillExample = () => {
  importJsonStr.value = JSON.stringify([{ label: '示例', value: '1' }], null, 2)
}

// 是否有固定的列定义
const hasFixedColumns = computed(() => props.columnsDef && props.columnsDef.length > 0)

/**
 * 打开对话框，初始化数据
 */
const openDialog = () => {
  let data = props.modelValue
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (e) {
      data = []
    }
  }
  
  if (!Array.isArray(data)) {
    data = []
  }

  // 决定模式
  if (hasFixedColumns.value) {
    isObjectArray.value = true
  } else if (props.mode === 'simple') {
    isObjectArray.value = false
  } else if (props.mode === 'object') {
    isObjectArray.value = true
  } else {
    // auto mode
    if (data.length > 0 && typeof data[0] !== 'object') {
      isObjectArray.value = false
    } else {
      isObjectArray.value = true
    }
  }

  // 初始化表格数据
  if (isObjectArray.value) {
    if (hasFixedColumns.value) {
        // 使用预定义列初始化
        tableData.value = data.map(item => {
            const newItem = {}
            props.columnsDef.forEach(col => {
                newItem[col.prop] = (item && item[col.prop] !== undefined) ? item[col.prop] : (col.default || '')
            })
            return newItem
        })
    } else {
        // 动态推断列
        const keys = new Set(['label', 'value'])
        data.forEach(item => {
            if (item && typeof item === 'object') {
                Object.keys(item).forEach(k => keys.add(k))
            }
        })
        columns.value = Array.from(keys)
        tableData.value = data.map(item => {
            const newItem = { ...item }
            columns.value.forEach(col => {
                if (!(col in newItem)) newItem[col] = ''
            })
            return newItem
        })
    }
  } else {
    // 简单数组模式
    tableData.value = data.map(item => ({ value: item }))
  }
  
  dialogVisible.value = true
}

/**
 * 处理 JSON 导入
 */
const handleImportJson = () => {
  if (!importJsonStr.value.trim()) {
    return
  }

  try {
    // 尝试解析 JSON，允许非严格 JSON (如属性名未加引号)
    // 这里先尝试标准 JSON.parse，如果失败可以用 eval 或 new Function (需谨慎)
    // 为了简单和安全，我们先只支持标准 JSON
    let parsedData = JSON.parse(importJsonStr.value)
    
    if (!Array.isArray(parsedData)) {
       // 如果是单个对象，转为数组
       if (typeof parsedData === 'object' && parsedData !== null) {
          parsedData = [parsedData]
       } else {
          throw new Error('导入的内容不是有效的 JSON 数组或对象')
       }
    }

    // 处理导入的数据，确保符合当前的列结构
    const newItems = parsedData.map(item => {
        const newItem = {}
        if (hasFixedColumns.value) {
            // 固定列模式：只取定义的列，并处理默认值
            props.columnsDef.forEach(col => {
                newItem[col.prop] = (item && item[col.prop] !== undefined) ? item[col.prop] : (col.default !== undefined ? col.default : '')
            })
        } else {
            // 动态列模式：合并所有列
            const itemKeys = Object.keys(item)
            itemKeys.forEach(key => {
               if (!columns.value.includes(key)) {
                  columns.value.push(key)
               }
               newItem[key] = item[key]
            })
            // 确保旧数据的完整性
            columns.value.forEach(col => {
               if (newItem[col] === undefined) newItem[col] = ''
            })
        }
        return newItem
    })

    // 合并到现有数据
    tableData.value.push(...newItems)
    
    // 清空输入框并提示成功
    importJsonStr.value = ''
    ElMessage.success(`成功导入 ${newItems.length} 条数据`)
    // 可选：导入成功后自动关闭
    // showImport.value = false

  } catch (e) {
    ElMessageBox.alert('JSON 解析失败，请检查格式是否正确。\n示例: [{"value":"1", "label":"选项1"}]', '导入失败', {
       confirmButtonText: '确定',
       type: 'error'
    })
  }
}

/**
 * 新增一行数据
 */
const addItem = () => {
  if (isObjectArray.value) {
    const newItem = {}
    if (hasFixedColumns.value) {
        props.columnsDef.forEach(col => {
            let val = col.default
            if (val === undefined) {
                 if (col.type === 'array') val = []
                 else if (col.type === 'object') val = {}
                 else if (col.type === 'boolean') val = false
                 else if (col.type === 'number') val = 0
                 else val = ''
            }
            newItem[col.prop] = val
        })
    } else {
        columns.value.forEach(col => newItem[col] = '')
    }
    tableData.value.push(newItem)
  } else {
    tableData.value.push({ value: '' })
  }
}

/**
 * 删除一行数据
 * @param {number} index - 行索引
 */
const removeItem = (index) => {
  tableData.value.splice(index, 1)
}

/**
 * 新增列（仅动态模式可用）
 */
const addColumn = () => {
  if (hasFixedColumns.value) return; // 固定模式不可加列
  
  ElMessageBox.prompt('请输入新属性名', '新增列', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  }).then(({ value }) => {
    const colName = value && value.trim()
    if (colName && !columns.value.includes(colName)) {
      columns.value.push(colName)
      tableData.value.forEach(item => {
        item[colName] = ''
      })
    }
  }).catch(() => {})
}

/**
 * 删除列（仅动态模式可用）
 * @param {string} col - 列名
 */
const removeColumn = (col) => {
   if (hasFixedColumns.value) return; 

   columns.value = columns.value.filter(c => c !== col)
   tableData.value.forEach(item => {
     delete item[col]
   })
}

/**
 * 切换数组模式（仅无预定义列时可用）
 */
const toggleMode = () => {
    if (hasFixedColumns.value) return;

    if (isObjectArray.value) {
        // 切换到简单模式
        isObjectArray.value = false
        tableData.value = tableData.value.map(item => {
            const val = item.value || item.label || Object.values(item)[0] || ''
            return { value: val }
        })
    } else {
        // 切换到对象模式
        isObjectArray.value = true
        columns.value = ['label', 'value']
        tableData.value = tableData.value.map(item => ({
            label: item.value,
            value: item.value
        }))
    }
}

/**
 * 确认更改并关闭对话框
 */
const confirm = () => {
  let result
  if (isObjectArray.value) {
    result = tableData.value
  } else {
    result = tableData.value.map(item => item.value)
  }
  emit('update:modelValue', result)
  dialogVisible.value = false
}
</script>

<style scoped>
.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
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