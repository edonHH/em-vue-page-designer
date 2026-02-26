<template>
  <div class="school-management">
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <span>新增学校信息</span>
        </div>
      </template>

      <!-- 学校基本信息 -->
      <el-form
        ref="schoolFormRef"
        :model="schoolForm"
        :rules="schoolRules"
        label-width="120px"
        class="school-form"
      >
        <el-form-item label="学校名称" prop="schoolName">
          <el-input
            v-model="schoolForm.schoolName"
            placeholder="请输入学校名称"
            clearable
          />
        </el-form-item>

        <el-form-item label="学校代码" prop="schoolCode">
          <el-input
            v-model="schoolForm.schoolCode"
            placeholder="请输入学校代码"
            clearable
          />
        </el-form-item>

        <el-form-item label="学校地址" prop="address">
          <el-input
            v-model="schoolForm.address"
            placeholder="请输入学校地址"
            clearable
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="schoolForm.phone"
            placeholder="请输入联系电话"
            clearable
          />
        </el-form-item>

        <el-form-item label="学校类型" prop="schoolType">
          <el-select
            v-model="schoolForm.schoolType"
            placeholder="请选择学校类型"
            clearable
            class="w-full"
          >
            <el-option
              v-for="type in schoolTypeOptions"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="成立时间" prop="establishDate">
          <el-date-picker
            v-model="schoolForm.establishDate"
            type="date"
            placeholder="请选择成立时间"
            class="w-full"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="schoolForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <!-- 年级信息管理 -->
      <div class="grade-section">
        <div class="section-header">
          <h3>年级信息</h3>
          <el-button
            type="primary"
            :icon="Plus"
            @click="addGrade"
            size="small"
          >
            添加年级
          </el-button>
        </div>

        <div v-if="gradeList.length === 0" class="empty-grade">
          暂无年级信息，请点击"添加年级"按钮添加
        </div>

        <div v-else>
          <el-table
            :data="gradeList"
            border
            class="grade-table"
            row-key="tempId"
          >
            <el-table-column
              prop="gradeName"
              label="年级名称"
              width="150"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.gradeName"
                  placeholder="如：一年级"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="gradeCode"
              label="年级代码"
              width="120"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.gradeCode"
                  placeholder="如：G01"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="classCount"
              label="班级数量"
              width="120"
            >
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.classCount"
                  :min="1"
                  :max="50"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="studentCount"
              label="学生总数"
              width="120"
            >
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.studentCount"
                  :min="0"
                  controls-position="right"
                  style="width: 100%"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="headTeacher"
              label="年级组长"
              width="150"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.headTeacher"
                  placeholder="请输入年级组长"
                />
              </template>
            </el-table-column>

            <el-table-column
              prop="description"
              label="描述"
              min-width="200"
            >
              <template #default="scope">
                <el-input
                  v-model="scope.row.description"
                  placeholder="请输入年级描述"
                />
              </template>
            </el-table-column>

            <el-table-column
              label="操作"
              width="80"
              fixed="right"
            >
              <template #default="scope">
                <el-button
                  type="danger"
                  :icon="Delete"
                  @click="removeGrade(scope.row.tempId)"
                  link
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="form-actions">
        <el-button @click="resetForm">重置</el-button>
        <el-button
          type="primary"
          @click="submitForm"
          :loading="submitting"
        >
          提交
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 表单引用
const schoolFormRef = ref()

// 学校基本信息
const schoolForm = reactive({
  schoolName: '',
  schoolCode: '',
  address: '',
  phone: '',
  schoolType: '',
  establishDate: '',
  remark: ''
})

// 学校类型选项
const schoolTypeOptions = [
  { label: '幼儿园', value: 'kindergarten' },
  { label: '小学', value: 'primary' },
  { label: '初中', value: 'junior' },
  { label: '高中', value: 'senior' },
  { label: '大学', value: 'university' },
  { label: '培训机构', value: 'training' }
]

// 表单验证规则
const schoolRules = {
  schoolName: [
    { required: true, message: '请输入学校名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  schoolCode: [
    { required: true, message: '请输入学校代码', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9]+$/, message: '只能包含字母和数字', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  schoolType: [
    { required: true, message: '请选择学校类型', trigger: 'change' }
  ]
}

// 年级列表
const gradeList = ref([])
let gradeTempId = 0

/**
 * 添加年级行
 */
const addGrade = () => {
  gradeList.value.push({
    tempId: ++gradeTempId,
    gradeName: '',
    gradeCode: '',
    classCount: 1,
    studentCount: 0,
    headTeacher: '',
    description: ''
  })
}

/**
 * 删除年级行
 * @param {number} tempId 临时ID
 */
const removeGrade = (tempId) => {
  const index = gradeList.value.findIndex(item => item.tempId === tempId)
  if (index !== -1) {
    gradeList.value.splice(index, 1)
  }
}

// 提交状态
const submitting = ref(false)

/**
 * 计算属性：验证年级信息是否填写完整
 */
const isGradeValid = computed(() => {
  if (gradeList.value.length === 0) return true
  
  return gradeList.value.every(grade => 
    grade.gradeName && grade.gradeName.trim() &&
    grade.gradeCode && grade.gradeCode.trim()
  )
})

/**
 * 提交表单数据
 */
const submitForm = async () => {
  try {
    // 验证学校基本信息
    await schoolFormRef.value.validate()
    
    // 验证年级信息
    if (!isGradeValid.value) {
      ElMessage.warning('请填写完整的年级信息（年级名称和年级代码必填）')
      return
    }
    
    submitting.value = true
    
    // 准备提交数据
    const submitData = {
      schoolInfo: { ...schoolForm },
      gradeList: gradeList.value.map(({ tempId, ...rest }) => rest)
    }
    
    console.log('提交数据:', submitData)
    
    // 这里调用API提交数据
    // 模拟API调用
    setTimeout(() => {
      ElMessage.success('提交成功！')
      submitting.value = false
      resetForm()
    }, 1000)
    
  } catch (error) {
    console.error('表单验证失败:', error)
    submitting.value = false
  }
}

/**
 * 重置表单到初始状态
 */
const resetForm = () => {
  schoolFormRef.value.resetFields()
  gradeList.value = []
  gradeTempId = 0
  // 添加一个初始年级
  addGrade()
}

// 初始化时添加一个年级
addGrade()
</script>

<style scoped>

</style>