<template>
  <div class="page-el-carousel-item">
    <!-- 标题区域 -->
    <div class="item-header">
      <span class="item-label">{{ currentComponent.attributes.label || '走马灯项' }}</span>
      <span v-if="currentComponent.attributes.name" class="item-name">({{ currentComponent.attributes.name }})</span>
    </div>
    <!-- 内容区域，支持拖拽 -->
    <div class="item-content" ref="dragContainerRef">
       <component
        v-for="(child, index) in currentChildren"
        :key="child.id"
        :is="DesignCanvasItem"
        :element="child"
        :index="index"
        :siblings="currentChildren"
      />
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

const { designCanvasItemComponent } = emUsePageDesigner();
const DesignCanvasItem = designCanvasItemComponent || "div";

const dragContainerRef = ref(null);

/**
 * 获取默认插槽的索引
 */
const defaultSlotsIndex = computed(() => {
  if (!props.currentComponent || !props.currentComponent.slots) return -1;
  const defaultSlot = props.currentComponent.slots.find(s => s.name === "default");
  return defaultSlot ? props.currentComponent.slots.indexOf(defaultSlot) : -1;
});

/**
 * 获取子组件列表
 */
const currentChildren = computed(() => {
  if (defaultSlotsIndex.value === -1) return [];
  return props.currentComponent.slots[defaultSlotsIndex.value].children || [];
});

// 使用组合式函数处理拖放逻辑
emUseDesignCanvasDroppable(dragContainerRef, currentChildren, {
  direction: 'vertical',
  slotConfig: computed(() => {
    if (defaultSlotsIndex.value === -1) return null;
    return props.currentComponent.slots[defaultSlotsIndex.value];
  }),
  parentComponent: computed(() => props.currentComponent),
  getCloneContext: () => ({})
});
</script>

<style scoped>
.page-el-carousel-item {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  box-sizing: border-box;
  min-height: 120px; /* 确保有足够高度进行拖拽 */
}

.item-header {
  background-color: #f0f2f5;
  padding: 5px 8px;
  font-size: 12px;
  color: #606266;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  gap: 5px;
}

.item-label {
  font-weight: bold;
}

.item-name {
  color: #909399;
}

.item-content {
  padding: 10px;
  flex: 1;
  position: relative;
  overflow: hidden;
}

.item-content:empty::before {
  content: "拖入内容";
  color: #e4e7ed;
  font-size: 12px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>
