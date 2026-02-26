<template>
  <component 
    v-if="!element.interactiveOverlay"
    :is="getComponent(element)" 
    v-bind="computedAttributes" 
    :data-component-id="element.id"
    @click.stop.prevent="setSelectedComponent(index, element)" 
    :currentComponent="element" 
    class="design-component-item"
    :class="[element.styles?.className, `em-id-${element.id}`]" 
    :style="element.styles?.properties"
  >
    <template v-for="(slot, slotindex) in element.slots" :key="slotindex" v-slot:[slot.name]="slotProps">
      <design-canvas-items :pageJsonConfig="slot.children" :parentComponent="element" :slotConfig="slot"
        :designStyle="slot.designStyle" />
    </template>
  </component>
  <div 
    v-else
    class="design-component-wrapper has-interactive-overlay"
    @click.stop.prevent="setSelectedComponent(index, element)"
  >
    <component 
      :is="getComponent(element)" 
      v-bind="computedAttributes" 
      :data-component-id="element.id"
      :currentComponent="element" 
      class="design-component-item"
      :class="[element.styles?.className, `em-id-${element.id}`]" 
      :style="element.styles?.properties"
    >
      <template v-for="(slot, slotindex) in element.slots" :key="slotindex" v-slot:[slot.name]="slotProps">
        <design-canvas-items :pageJsonConfig="slot.children" :parentComponent="element" :slotConfig="slot"
          :designStyle="slot.designStyle" />
      </template>
    </component>
    <div class="interactive-overlay"></div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, ref } from "vue";
import { usePageDesigner } from "./composables/usePageDesigner";

const DesignCanvasItems = defineAsyncComponent(() => import("./DesignCanvasItems.vue"));

defineOptions({
  name: "DesignCanvasItem",
});

// 注入全局状态
const {
  rootConfig,
  selectedComponent,
  canvasComponentMap,
  validationErrors,
  componentAttributeConfig
} = usePageDesigner();

const props = defineProps({
  element: {
    type: Object, // 当前组件的配置对象
    default: () => ({}),
  },
  index: {
    type: Number,
    default: 0,
  },
  siblings: {
    type: Array, // 兄弟节点列表
    default: () => [],
  },
});

// 计算属性：处理属性绑定
// 如果属性被配置为“新建变量”或“引用变量”，则从 rootConfig.script.data 中解析真实值
const computedAttributes = computed(() => {
  const attrs = { ...props.element.attributes };
  const settings = props.element.attributeSettings || {};

  for (const key in attrs) {
    const setting = settings[key];
    // 检查该属性是否配置为变量引用类型
    if (setting && (setting.type === 'new' || setting.type === 'reference')) {
      const varName = attrs[key];
      let resolvedValue = undefined;

      // 1. 尝试解析变量值
      if (varName && typeof varName === 'string') {
        const data = rootConfig.value?.script?.data;
        if (data) {
          // 支持路径形式的变量 (e.g., "form.user.name")
          resolvedValue = varName.split('.').reduce((acc, key) => acc?.[key], data);
        }
      }

      // 2. 如果解析值为 undefined/null (或未设置变量名)，尝试使用默认值
      if (resolvedValue === undefined || resolvedValue === null) {
        // 尝试从全局配置中获取默认值
        const compType = props.element.panelComponent;
        if (compType && componentAttributeConfig.value?.[compType]?.attributes?.[key]?.defaultValue !== undefined) {
          resolvedValue = componentAttributeConfig.value[compType].attributes[key].defaultValue;
        }
      }

  

      attrs[key] = resolvedValue;
    }

  }
  return attrs;
});

/**
 * 设置当前选中的组件
 * @param {number} index 组件索引
 * @param {Object} element 组件配置对象
 */
const setSelectedComponent = (index, element) => {
  selectedComponent.value = element;
};

/**
 * 根据配置获取实际渲染的 Vue 组件
 * @param {Object} element 组件配置对象
 * @returns {Object|string} Vue 组件对象或标签名
 */
const getComponent = (element) => {
  const map =
    canvasComponentMap &&
      typeof canvasComponentMap === "object" &&
      "value" in canvasComponentMap
      ? canvasComponentMap.value
      : canvasComponentMap;
  if (map && element && element.canvasComponent && map[element.canvasComponent]) {
    return map[element.canvasComponent];
  }
  return element.canvasComponent || "div"; // 默认为 div
};
</script>

<style scoped lang="less">
.design-component-wrapper {
  position: relative;
  display: inline-block;
  width: 100%;

  .design-component-item {
    pointer-events: none;
  }
}

.interactive-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  cursor: pointer;
  background: transparent;
}
</style>

<style lang="less">
.design-component-item[data-component-id] {
  padding: 10px;
  min-height: 20px;
}
</style>
