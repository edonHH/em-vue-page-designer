<template>
  <div class="page-el-descriptions-item">
    <!-- 标签区域 -->
    <div class="item-label">
      {{ currentComponent.attributes.label || '标签' }}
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
.page-el-descriptions-item {
  display: flex;
  flex-direction: column;
  border: 1px dashed #dcdfe6;
  background: #fff;
  height: 100%;
  box-sizing: border-box;
}

/* 模仿 el-descriptions-item 的 label 样式 */
.item-label {
  background-color: #fafafa;
  padding: 8px 10px;
  font-weight: bold;
  font-size: 13px;
  color: #606266;
  border-bottom: 1px dashed #e4e7ed;
}

/* 模仿 el-descriptions-item 的 content 样式 */
.item-content {
  padding: 10px;
  min-height: 40px;
  flex: 1;
  position: relative;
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
