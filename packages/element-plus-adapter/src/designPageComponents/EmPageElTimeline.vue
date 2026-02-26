<template>
  <div class="page-el-timeline">
    <!-- 头部显示 -->
    <div class="timeline-header">
      <span class="title">时间线</span>
      <span class="info" v-if="currentComponent.attributes.reverse">
        (倒序)
      </span>
    </div>
    <!-- 模拟容器 -->
    <div 
      class="el-timeline timeline-container" 
      ref="dragContainerRef"
      :style="{ padding: '10px' }"
    >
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

/**
 * Props 定义
 */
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
  direction: 'vertical',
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
.page-el-timeline {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  overflow: hidden;
}

.timeline-header {
  background-color: #f5f7fa;
  padding: 8px 12px;
  font-size: 13px;
  border-bottom: 1px solid #EBEEF5;
  color: #606266;
  font-weight: 600;
}

.timeline-info {
  margin-left: 8px;
  font-weight: normal;
  color: #909399;
  font-size: 12px;
}

.timeline-container {
  min-height: 100px;
}

/* 隐藏最后一个子元素的尾线 */
:deep(.timeline-container > *:last-child .el-timeline-item__tail) {
  display: none;
}
</style>
