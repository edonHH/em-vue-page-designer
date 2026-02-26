<template>

  <!-- 定位父容器的标记: 用于在 DOM 中找到当前组件列表的父元素，将其作为 Drop Zone -->
  <span ref="markerRef" style="display: none;"></span>
  <design-canvas-item v-for="(element, index) in pageJsonConfig" :key="element.id" :element="element" :index="index"
    :siblings="pageJsonConfig"></design-canvas-item>
</template>

<script setup>
import { computed, ref, toRef, defineAsyncComponent } from "vue";
import _ from "lodash";
const DesignCanvasItem = defineAsyncComponent(() => import("./DesignCanvasItem.vue"));
import { useDesignCanvasDroppable } from "./composables/useDesignCanvasDroppable";

defineOptions({
  name: "DesignCanvasItems",
});

const props = defineProps({
  pageJsonConfig: {
    type: Array, // 当前列表的组件配置数组
    default: () => [],
  },
  parentComponent: {
    type: Object, // 父组件配置 (如果有)
    default: () => { },
  },
  slotConfig: {
    type: Object,
    default: () => ({}),
  },
  designStyle: {
    type: Object,
    default: () => { },
  }
});

const markerRef = ref(null);

// 使用 computed 包装 pageJsonConfig，确保它是响应式的 Ref
const listModel = computed(() => props.pageJsonConfig);

useDesignCanvasDroppable(markerRef, listModel, {
  resolveTarget: (el) => el.parentNode,
  style: props.designStyle,
  emptyClass: 'design-list-empty',
  slotConfig: toRef(props, 'slotConfig'),
  parentComponent: toRef(props, 'parentComponent'),
  getCloneContext: () => {
    return {};
  }
});
</script>

<style lang="less">
/* 当容器元素作为拖放区域时的全局样式 */
.design-list-container {
  outline: 1px dashed rgba(121, 187, 255, 0.9);
}

/* 空状态样式 - 动态添加到父容器 */
.design-list-empty {
  min-height: 20px;
  min-width: 50px;
  background-color: #fbfdff;
  background-image:
    repeating-linear-gradient(0deg,
      rgba(64, 158, 255, 0.08) 0,
      rgba(64, 158, 255, 0.08) 1px,
      transparent 1px,
      transparent 16px),
    repeating-linear-gradient(90deg,
      rgba(64, 158, 255, 0.08) 0,
      rgba(64, 158, 255, 0.08) 1px,
      transparent 1px,
      transparent 16px);
}

.design-list-empty::after {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  content: "";
  white-space: pre;
  text-align: center;
  line-height: 20px;
  font-size: 13px;
  letter-spacing: 0.2px;
  color: #606266;
  pointer-events: none;
  display: block;
}

.design-list-empty:hover {
  border-color: #409eff;
  background-color: #f5faff;
  box-shadow:
    0 0 0 1px rgba(64, 158, 255, 0.08) inset,
    0 8px 18px rgba(0, 0, 0, 0.04);
}
</style>
