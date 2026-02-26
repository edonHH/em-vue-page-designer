<template>
  <div class="page-el-descriptions">
    <!-- 头部显示 -->
    <div class="descriptions-header">
      {{ currentComponent.attributes.title || '描述列表' }}
    </div>
    <!-- 模拟网格布局区域 -->
    <el-row
      ref="dragContainerRef"
      class="drag-container"
      :gutter="10"
      style="flex-wrap: wrap;" 
    >
      <el-col
        v-for="(slotChildren, index) in currentChildren"
        :key="slotChildren.id"
        :span="getSpan(slotChildren)"
        class="component-container"
      >
        <component
          :is="DesignCanvasItem"
          :element="slotChildren"
          :index="index"
          :siblings="currentChildren"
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
    required: true
  },
});

// 获取设计器全局组件
const { designCanvasItemComponent } = emUsePageDesigner();
const DesignCanvasItem = designCanvasItemComponent || "div";

const dragContainerRef = ref(null);

/**
 * 获取默认插槽的索引
 * 用于定位存放 el-descriptions-item 的插槽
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

/**
 * 计算每个子项的 span (占用列数)
 * 逻辑：24 / 列数 * 子项span
 * @param {Object} child 子组件对象
 */
const getSpan = (child) => {
  // 获取父级列数配置，默认为3
  const column = props.currentComponent.attributes.column || 3;
  // 获取子项的跨度配置，默认为1
  const childSpan = child.attributes.span || 1;
  
  // 防止除以0，最小为1
  const cols = column > 0 ? column : 3;
  
  // 计算基础跨度 (24栅格系统)
  const baseSpan = Math.floor(24 / cols);
  
  // 最终跨度，最大24
  return Math.min(24, baseSpan * childSpan);
};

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
  getCloneContext: () => ({})
});
</script>

<style scoped>
.page-el-descriptions {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  background: #fff;
  margin-bottom: 10px;
}
.descriptions-header {
  background-color: #f5f7fa;
  padding: 10px 15px;
  font-weight: 600;
  color: #606266;
  border-bottom: 1px solid #dcdfe6;
}
.drag-container {
  min-height: 80px;
  width: 100%;
  padding: 10px;
  position: relative;
  background-color: #fff;
}
.drag-container::before {
  content: "拖拽描述列表项到此处";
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
.component-container {
  margin-bottom: 10px;
}
</style>
