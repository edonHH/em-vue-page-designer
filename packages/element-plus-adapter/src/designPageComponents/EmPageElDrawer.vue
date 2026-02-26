<template>
  <div class="page-el-drawer" :class="[directionClass]">
    <!-- 头部区域 (Header Slot) -->
    <div ref="headerRef" class="drawer-header">
      <div v-if="headerChildren.length === 0" class="drawer-title">
        {{ currentComponent.attributes.title || 'Drawer Title' }}
      </div>
      <component
        v-for="(child, index) in headerChildren"
        :key="child.id"
        :is="DesignCanvasItem"
        :element="child"
        :index="index"
        :siblings="headerChildren"
      />
    </div>

    <!-- 内容区域 (Default Slot) -->
    <div ref="defaultRef" class="drawer-body">
      <div v-if="defaultChildren.length === 0" class="empty-body-placeholder">
        内容区域 (拖拽组件到此处)
      </div>
      <component
        v-for="(child, index) in defaultChildren"
        :key="child.id"
        :is="DesignCanvasItem"
        :element="child"
        :index="index"
        :siblings="defaultChildren"
      />
    </div>

    <!-- 底部区域 (Footer Slot) -->
    <div ref="footerRef" class="drawer-footer">
      <div v-if="footerChildren.length === 0" class="empty-footer-placeholder">
        底部区域 (拖拽按钮到此处)
      </div>
      <component
        v-for="(child, index) in footerChildren"
        :key="child.id"
        :is="DesignCanvasItem"
        :element="child"
        :index="index"
        :siblings="footerChildren"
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

// 获取设计器全局组件
const { designCanvasItemComponent } = emUsePageDesigner();
const DesignCanvasItem = designCanvasItemComponent || "div";

// Refs for drop zones
const headerRef = ref(null);
const defaultRef = ref(null);
const footerRef = ref(null);

// Helper to get slot children and config
const getSlotData = (slotName) => {
  if (!props.currentComponent || !props.currentComponent.slots) {
    return { index: -1, children: [], config: null };
  }
  const slot = props.currentComponent.slots.find(s => s.name === slotName);
  const index = slot ? props.currentComponent.slots.indexOf(slot) : -1;
  return {
    index,
    children: slot ? slot.children || [] : [],
    config: slot || null
  };
};

// Computed children for each slot
const headerChildren = computed(() => getSlotData('header').children);
const defaultChildren = computed(() => getSlotData('default').children);
const footerChildren = computed(() => getSlotData('footer').children);

// Computed slot configs
const headerSlotConfig = computed(() => getSlotData('header').config);
const defaultSlotConfig = computed(() => getSlotData('default').config);
const footerSlotConfig = computed(() => getSlotData('footer').config);

// Direction class based on drawer direction
const directionClass = computed(() => {
  const direction = props.currentComponent.attributes.direction || 'rtl';
  return `drawer-${direction}`;
});

// 1. Setup Header Droppable
emUseDesignCanvasDroppable(headerRef, headerChildren, {
  direction: 'horizontal',
  slotConfig: headerSlotConfig,
  parentComponent: computed(() => props.currentComponent),
  getCloneContext: () => ({})
});

// 2. Setup Default (Body) Droppable
emUseDesignCanvasDroppable(defaultRef, defaultChildren, {
  direction: 'vertical',
  slotConfig: defaultSlotConfig,
  parentComponent: computed(() => props.currentComponent),
  getCloneContext: () => ({})
});

// 3. Setup Footer Droppable
emUseDesignCanvasDroppable(footerRef, footerChildren, {
  direction: 'horizontal',
  slotConfig: footerSlotConfig,
  parentComponent: computed(() => props.currentComponent),
  getCloneContext: () => ({})
});

</script>

<style scoped>
.page-el-drawer {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 10px;
  display: flex;
  flex-direction: column;
  min-height: 200px;
  position: relative;
}

/* Direction indicator */
.page-el-drawer::before {
  content: '';
  position: absolute;
  background: #409eff;
  opacity: 0.3;
}

.drawer-ltr::before,
.drawer-rtl::before {
  top: 0;
  bottom: 0;
  width: 4px;
}

.drawer-ltr::before {
  left: 0;
}

.drawer-rtl::before {
  right: 0;
}

.drawer-ttb::before,
.drawer-btt::before {
  left: 0;
  right: 0;
  height: 4px;
}

.drawer-ttb::before {
  top: 0;
}

.drawer-btt::before {
  bottom: 0;
}

.drawer-header {
  padding: 20px;
  padding-bottom: 10px;
  border-bottom: 1px dashed #eee;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  min-height: 50px;
  position: relative;
}

.drawer-title {
  font-size: 18px;
  color: #303133;
  line-height: 24px;
  margin-right: 10px;
}

.drawer-body {
  padding: 30px 20px;
  color: #606266;
  font-size: 14px;
  flex: 1;
  min-height: 100px;
  border-bottom: 1px dashed #eee;
  position: relative;
}

.drawer-footer {
  padding: 10px 20px 20px;
  text-align: right;
  box-sizing: border-box;
  min-height: 60px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  position: relative;
}

/* Empty Placeholders */
.empty-body-placeholder,
.empty-footer-placeholder {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #c0c4cc;
  font-size: 12px;
  pointer-events: none;
  white-space: nowrap;
}
</style>
