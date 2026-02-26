<template>
  <div class="page-el-carousel">
    <!-- 头部显示 -->
    <div class="carousel-header">
      {{ currentComponent.attributes.title || '走马灯' }}
      <span class="carousel-info">
        (方向: {{ currentComponent.attributes.direction || 'horizontal' }}, 
         高度: {{ currentComponent.attributes.height || '150px' }})
      </span>
    </div>
    <!-- 模拟布局区域：将所有项平铺显示以便编辑 -->
    <div
      ref="dragContainerRef"
      class="drag-container"
      :class="{ 'is-vertical': currentComponent.attributes.direction === 'vertical' }"
    >
      <div
        v-for="(slotChildren, index) in currentChildren"
        :key="slotChildren.id"
        class="carousel-item-wrapper"
      >
        <div class="item-index-badge">Item {{ index + 1 }}</div>
        <component
          :is="DesignCanvasItem"
          :element="slotChildren"
          :index="index"
          :siblings="currentChildren"
        />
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
    required: true
  },
});

// 获取设计器全局组件
const { designCanvasItemComponent } = emUsePageDesigner();
const DesignCanvasItem = designCanvasItemComponent || "div";

const dragContainerRef = ref(null);

/**
 * 获取默认插槽的索引
 * 用于定位存放 el-carousel-item 的插槽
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
  return props.currentComponent.slots[defaultSlotsIndex.value].children || [];
});

// 使用组合式函数处理拖放逻辑
emUseDesignCanvasDroppable(dragContainerRef, currentChildren, {
  direction: computed(() => props.currentComponent.attributes.direction === 'vertical' ? 'vertical' : 'horizontal'),
  slotConfig: computed(() => {
    if (defaultSlotsIndex.value === -1) return null
    return props.currentComponent && props.currentComponent.slots
      ? props.currentComponent.slots[defaultSlotsIndex.value]
      : null
  }),
  parentComponent: computed(() => props.currentComponent || null),
  getCloneContext: () => ({})
});
</script>

<style scoped>
.page-el-carousel {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  background: #fff;
  margin-bottom: 10px;
}
.carousel-header {
  background-color: #f5f7fa;
  padding: 10px 15px;
  font-weight: 600;
  color: #606266;
  border-bottom: 1px solid #dcdfe6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.carousel-info {
  font-size: 12px;
  font-weight: normal;
  color: #909399;
}
.drag-container {
  min-height: 100px;
  width: 100%;
  padding: 10px;
  position: relative;
  background-color: #fff;
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 10px;
}
.drag-container.is-vertical {
  flex-direction: column;
  overflow-x: hidden;
  overflow-y: auto;
}
.drag-container::before {
  content: "拖拽走马灯项到此处";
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
.carousel-item-wrapper {
  flex: 1;
  min-width: 200px; /* 保证水平排列时有足够宽度 */
  border: 1px dashed #e4e7ed;
  padding: 5px;
  position: relative;
  background: #fdfdfd;
}
.drag-container.is-vertical .carousel-item-wrapper {
  min-width: auto;
  min-height: 100px;
}
.item-index-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #909399;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-bottom-left-radius: 4px;
  z-index: 1;
  pointer-events: none;
}
</style>
