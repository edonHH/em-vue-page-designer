<template>
  <div class="page-el-table">
    <div class="table-header">
      表格
    </div>
    <el-row
      ref="dragContainerRef"
      class="drag-container"
      gutter="10"
    >
      <el-col
        v-for="(slotChildren, index) in currentComponent.slots[defaultSlotsIndex]
          .children"
        :key="slotChildren.id"
        :span="colSpan"
        class="component-container"
      >
        <component
          :is="DesignCanvasItem"
          :element="slotChildren"
          :index="index"
          :siblings="currentComponent.slots[defaultSlotsIndex].children"
        />
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import { computed, ref } from "vue";
import { emUseDesignCanvasDroppable, emUsePageDesigner } from "em-vue-page-designer";

const props = defineProps({
  currentComponent: {
    type: Object,
  },
});

const { designCanvasItemComponent } = emUsePageDesigner();
const DesignCanvasItem = designCanvasItemComponent || "div";

const dragContainerRef = ref(null);

/**
 * 获取默认插槽的索引
 */
const defaultSlotsIndex = computed(() => {
  if (!props.currentComponent || !props.currentComponent.slots) {
    return -1;
  }
  const defaultSlot = props.currentComponent.slots.find(
    (element) => element.name === "default"
  );
  return defaultSlot ? props.currentComponent.slots.indexOf(defaultSlot) : -1;
});

/**
 * 计算每列占据的 span 值 (24 / 子组件数量)
 */
const colSpan = computed(() => {
  if (
    !props.currentComponent ||
    !props.currentComponent.slots ||
    defaultSlotsIndex.value === -1
  ) {
    return 24;
  }
  const children = props.currentComponent.slots[defaultSlotsIndex.value].children;
  const length = children ? children.length : 0;
  if (length === 0) {
    return 24;
  }
  return Math.floor(24 / length);
});

/**
 * 当前默认插槽下的子组件列表
 */
const currentChildren = computed(() => {
  if (defaultSlotsIndex.value === -1) return [];
  return props.currentComponent.slots[defaultSlotsIndex.value].children;
});

// 使用组合式函数处理拖放逻辑
emUseDesignCanvasDroppable(dragContainerRef, currentChildren, {
  direction: 'horizontal',
  slotConfig: computed(() => {
    if (defaultSlotsIndex.value === -1) return null
    return props.currentComponent && props.currentComponent.slots
      ? props.currentComponent.slots[defaultSlotsIndex.value]
      : null
  }),
  parentComponent: computed(() => props.currentComponent || null),
  /**
   * 获取克隆组件时的上下文数据
   * @returns {Object} 克隆上下文
   */
  getCloneContext: () => {
    return {};
  }
});

</script>
<style scoped>
.page-el-table {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.table-header {
  background-color: #f5f7fa;
  padding: 10px 15px;
  font-weight: 600;
  color: #606266;
  border-bottom: 1px solid #dcdfe6;
}
.drag-container {
  min-height: 120px;
  width: 100%;
  background-color: #fafafa;
  padding: 15px;
  position: relative;
}
.drag-container::before {
  content: "拖拽表格列到此处";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #c0c4cc;
  font-size: 14px;
  pointer-events: none;
}
.drag-container:empty::before {
  display: block;
}
.drag-container:not(:empty)::before {
  display: none;
}
.component-wrapper-selected {
  outline: 2px solid #409eff;
}
.component-container {
  position: relative;
  cursor: pointer;
}
</style>

