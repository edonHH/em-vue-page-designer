<template>
  <el-collapse-item :name="COLLAPSE_NAMES.BASIC">
    <template #title>
      <div class="collapse-title">
        <el-icon class="collapse-icon">
          <InfoFilled />
        </el-icon>
        <span>基础信息</span>
      </div>
    </template>
    <div class="collapse-content">
      <el-form-item label="组件标识" :error="fieldError">
        <el-input v-model="selectedComponent.emKey" placeholder="请输入组件唯一标识" />
      </el-form-item>
      <el-form-item label="快速导航">
        <el-button-group class="nav-btn-group">
          <el-tooltip content="前往父级组件" placement="top">
            <el-button :disabled="!currentNodeInfo?.parent" @click="$emit('select-parent')" size="small">
              <el-icon>
                <Top />
              </el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="上一个兄弟组件" placement="top">
            <el-button :disabled="!currentNodeInfo || currentNodeInfo.index <= 0" @click="$emit('select-prev')"
              size="small">
              <el-icon>
                <Back />
              </el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="下一个兄弟组件" placement="top">
            <el-button
              :disabled="!currentNodeInfo || !currentNodeInfo.parentList || currentNodeInfo.index >= currentNodeInfo.parentList.length - 1"
              @click="$emit('select-next')" size="small">
              <el-icon>
                <Right />
              </el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="进入子级组件" placement="top">
            <el-button :disabled="!hasChild" @click="$emit('select-child')" size="small">
              <el-icon>
                <Bottom />
              </el-icon>
            </el-button>
          </el-tooltip>
        </el-button-group>
      </el-form-item>
    </div>
  </el-collapse-item>
</template>

<script setup>
import { ElCollapseItem, ElIcon, ElFormItem, ElInput, ElButtonGroup, ElButton, ElTooltip } from 'element-plus'
import { InfoFilled, Top, Back, Right, Bottom } from '@element-plus/icons-vue'
import { COLLAPSE_NAMES } from '../constants'

defineProps({
  selectedComponent: {
    type: Object,
    required: true
  },
  currentNodeInfo: {
    type: Object,
    default: null
  },
  hasChild: {
    type: Boolean,
    default: false
  },
  fieldError: {
    type: String,
    default: ''
  }
})

defineEmits(['select-parent', 'select-prev', 'select-next', 'select-child'])
</script>

<style scoped lang="less">
.collapse-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.collapse-icon {
  font-size: 16px;
}

.collapse-content {
  padding: 0 4px;
}

.nav-btn-group {
  width: 100%;
  display: flex;
}

.nav-btn-group .el-button {
  flex: 1;
}
</style>
