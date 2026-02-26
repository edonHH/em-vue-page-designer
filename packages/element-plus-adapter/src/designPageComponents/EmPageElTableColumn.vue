<template>
  <div class="em-page-el-table-column">
    <div class="column-label">
      {{ currentComponent.attributes.label }}
    </div>
    <div class="page-el-table">
      <div
        ref="dragContainerRef"
        class="drag-container"
      >
        <div
          v-for="(slotChildren, index) in currentComponent.slots[
            defaultSlotsIndex
          ].children"
          :key="slotChildren.id"
          class="canvas-item component-container"
        >
          <component
            :is="DesignCanvasItem"
            :element="slotChildren"
            :index="index"
            :siblings="currentComponent.slots[defaultSlotsIndex].children"
          />
        </div>
      </div>
    </div>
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
 * 当前默认插槽下的子组件列表
 */
const currentChildren = computed(() => {
  if (defaultSlotsIndex.value === -1) return [];
  return props.currentComponent.slots[defaultSlotsIndex.value].children;
});

// 使用组合式函数处理拖放逻辑
emUseDesignCanvasDroppable(dragContainerRef, currentChildren, {
  direction: 'vertical',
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
.drag-container {
  min-height: 50px;
  width: 100%;
  background-color: #fafafa;
  position: relative;
}
.drag-container::before {
  content: "拖拽字段到此处";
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
.column-label {
  padding: 8px 12px;
  background-color: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  margin-bottom: 10px;
  font-weight: 500;
  color: #606266;
  text-align: center;
}
.component-container {
  position: relative;
  cursor: pointer;
  margin: 20px;
}
</style>

