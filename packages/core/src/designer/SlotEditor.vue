<template>
  <div class="slot-design-area" :class="{ 'active': visible }">
    <div class="slot-header">
      <div class="header-left">
        <el-icon class="header-icon">
          <EditPen />
        </el-icon>
        <span class="header-title">
          插槽详细设计
        </span>
        <span class="slot-name-badge" v-if="currentEditingSlot.slotConfig">
          {{ currentEditingSlot.slotConfig?.title || currentEditingSlot.slotConfig?.name }}
        </span>
        <span class="sub-title" v-if="currentEditingSlot.component?.emTitle">
          (所属组件: {{ currentEditingSlot.component.emTitle }})
        </span>
      </div>
      <el-button class="close-btn" link @click="closeSlotEditor">
        <el-icon>
          <Close />
        </el-icon>
      </el-button>
    </div>
    <div class="slot-content">
      <div class="slot-content-inner">
        <DesignOverlay rootSelector=".slot-content-inner" />
        <DesignCanvasItems v-if="currentEditingSlot.slotConfig"
          :pageJsonConfig="currentEditingSlot.slotConfig.children || []" :parentComponent="currentEditingSlot.component"
          :slotConfig="currentEditingSlot.slotConfig" :designStyle="{ minHeight: '100%', padding: '20px' }" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { Close, EditPen } from '@element-plus/icons-vue';
import { usePageDesigner } from './composables/usePageDesigner';
import DesignOverlay from './DesignOverlay.vue';
import DesignCanvasItems from './DesignCanvasItems.vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const { currentEditingSlot, closeSlotEditor } = usePageDesigner();
</script>

<style scoped>
.slot-design-area {
  height: 0;
  opacity: 0;
  border-bottom: 0px solid transparent;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
  box-sizing: border-box;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
  z-index: 10;
}

.slot-design-area.active {
  height: 35%;
  opacity: 1;
  border-bottom: 1px solid #dcdfe6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.slot-header {
  height: 44px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  z-index: 10;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 16px;
  color: #409eff;
  margin-right: 4px;
}

.header-title {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.slot-name-badge {
  background-color: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  margin: 0 4px;
}

.sub-title {
  color: #909399;
  font-weight: normal;
  margin-left: 8px;
  font-size: 13px;
}

.close-btn {
  font-size: 16px;
  color: #909399;
  transition: all 0.2s;
}

.close-btn:hover {
  color: #f56c6c;
  background-color: #fef0f0;
  border-radius: 50%;
  width: 24px;
  height: 24px;
}

.slot-content {
  flex: 1;
  overflow: hidden;
  position: relative;
  background-color: #f0f2f5;
  display: flex;
  flex-direction: column;
}

.slot-content-inner {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
  background-color: #f0f2f5;
}

/* Override DesignCanvasItems style within slot editor if needed */
.slot-content-inner :deep(.design-canvas-items) {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: 100%;
}
</style>