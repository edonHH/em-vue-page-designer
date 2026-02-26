<template>
  <div class="page-el-timeline-item el-timeline-item">
    <!-- 尾线 -->
    <div class="el-timeline-item__tail"></div>

    <!-- 节点圆点 -->
    <div 
      class="el-timeline-item__node"
      :class="[
        `el-timeline-item__node--${attributes.size || 'normal'}`,
        `el-timeline-item__node--${attributes.type || ''}`,
        { 'is-hollow': attributes.hollow }
      ]"
      :style="{ backgroundColor: attributes.color }"
    >
      <!-- 简单图标占位，如果需要完整支持需注册图标组件 -->
      <i v-if="attributes.icon" :class="attributes.icon" class="el-timeline-item__icon"></i>
    </div>

    <!-- 内容包装 -->
    <div class="el-timeline-item__wrapper">
      <!-- 上方时间戳 -->
      <div 
        v-if="!attributes['hide-timestamp'] && attributes.placement === 'top'"
        class="el-timeline-item__timestamp is-top"
      >
        {{ attributes.timestamp || '时间戳' }}
      </div>

      <!-- 内容插槽 (拖拽区域) -->
      <div class="el-timeline-item__content content-area" ref="dragContainerRef">
        <component
          v-for="(child, index) in currentChildren"
          :key="child.id"
          :is="DesignCanvasItem"
          :element="child"
          :index="index"
          :siblings="currentChildren"
        />
        <!-- 空状态提示 -->
        <div v-if="currentChildren.length === 0" class="empty-placeholder">
          拖入内容
        </div>
      </div>

      <!-- 下方时间戳 -->
      <div 
        v-if="!attributes['hide-timestamp'] && attributes.placement !== 'top'"
        class="el-timeline-item__timestamp is-bottom"
      >
        {{ attributes.timestamp || '时间戳' }}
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

const attributes = computed(() => props.currentComponent.attributes || {});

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
.page-el-timeline-item {
  position: relative;
  padding-bottom: 20px;
}

.el-timeline-item__tail {
  position: absolute;
  left: 4px;
  height: 100%;
  border-left: 2px solid #e4e7ed;
}

.el-timeline-item__node {
  position: absolute;
  background-color: #e4e7ed;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.el-timeline-item__node--normal {
  left: -1px;
  width: 12px;
  height: 12px;
}

.el-timeline-item__node--large {
  left: -2px;
  width: 14px;
  height: 14px;
}

.el-timeline-item__node--primary {
  background-color: #409eff;
}

.el-timeline-item__node--success {
  background-color: #67c23a;
}

.el-timeline-item__node--warning {
  background-color: #e6a23c;
}

.el-timeline-item__node--danger {
  background-color: #f56c6c;
}

.el-timeline-item__node--info {
  background-color: #909399;
}

.is-hollow {
  background-color: #fff;
  border-style: solid;
  border-width: 2px;
}

.el-timeline-item__wrapper {
  position: relative;
  padding-left: 28px;
  top: -3px;
}

.el-timeline-item__timestamp {
  color: #909399;
  line-height: 1;
  font-size: 13px;
}

.el-timeline-item__timestamp.is-top {
  margin-bottom: 8px;
  padding-top: 4px;
}

.el-timeline-item__timestamp.is-bottom {
  margin-top: 8px;
}

.content-area {
  min-height: 20px;
}

.empty-placeholder {
  padding: 8px;
  background: #f5f7fa;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  color: #c0c4cc;
  font-size: 12px;
  text-align: center;
}
</style>
