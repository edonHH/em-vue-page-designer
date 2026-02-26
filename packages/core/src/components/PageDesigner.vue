<template>
  <div class="page-list-designer">
    <el-splitter class="page-designer-container">
      <el-splitter-panel :min="200" :max="400" size="260" collapsible>
        <ComponentLibrary 
          :sidebarConfig="props.sidebarConfig"
          :componentKeyMap="componentKeyMap" />
      </el-splitter-panel>
      <el-splitter-panel>
        <div class="center-panel-layout">
          <SlotEditor :visible="slotEditVisible" />
          <div class="main-design-area" :class="{ 'shrink': slotEditVisible }">
            <DesignCanvas :key="'designer'" />
          </div>
        </div>
      </el-splitter-panel>
      <el-splitter-panel :min="260" :max="1000" size="500" collapsible>
        <PropertyPanel />
      </el-splitter-panel>
    </el-splitter>
  </div>
</template>

<script setup>
import { ref, toRef, watch } from "vue";
import { providePageDesigner } from "../designer/composables/usePageDesigner";
import ComponentLibrary from "../designer/ComponentLibrary.vue";
import DesignCanvas from "../designer/DesignCanvas.vue";
import DesignCanvasItem from "../designer/DesignCanvasItem.vue";
import DesignCanvasItems from "../designer/DesignCanvasItems.vue";
import SlotEditor from "../designer/SlotEditor.vue";
import PropertyPanel from "../designer/PropertyPanel.vue";

const componentKeyMap = ref({});
const selectedComponent = ref({});
const validationErrors = ref({});

const slotEditVisible = ref(false);
const currentEditingSlot = ref({
  component: null,
  slotConfig: null
});

/**
 * 递归查找组件
 */
const findComponentById = (items, id) => {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const res = findComponentById(item.children, id);
      if (res) return res;
    }
    if (item.slots) {
      for (const slot of item.slots) {
        if (slot.children) {
          const res = findComponentById(slot.children, id);
          if (res) return res;
        }
      }
    }
  }
  return null;
};

// 监听选中组件变化，如果当前编辑的插槽所属组件被删除，则关闭插槽编辑器
watch(selectedComponent, () => {
  if (slotEditVisible.value && currentEditingSlot.value.component) {
    const compId = currentEditingSlot.value.component.id;
    const exists = findComponentById(props.pageJsonConfig.template, compId);
    if (!exists) {
      closeSlotEditor();
    } else {
      // 组件还在，检查当前编辑的插槽是否还在
      const slotName = currentEditingSlot.value.slotConfig.name;
      // 重新获取最新的组件对象（selectedComponent 可能就是它，或者在树中查找）
      const currentComp = exists; // exists 就是最新的组件对象引用
      const slotStillExists = currentComp.slots && currentComp.slots.some(s => s.name === slotName);
      
      if (!slotStillExists) {
        closeSlotEditor();
      }
    }
  }
}, { deep: true });

const openSlotEditor = (slotConfig, component) => {
  // 确保 children 数组存在
  if (!slotConfig.children) {
    slotConfig.children = [];
  }
  
  currentEditingSlot.value = {
    component: component,
    slotConfig: slotConfig
  };
  slotEditVisible.value = true;
};

const closeSlotEditor = () => {
  slotEditVisible.value = false;
  currentEditingSlot.value = {
    component: null,
    slotConfig: null
  };
};

const props = defineProps({
  //页面Json配置,用于回显页面,首次加载为空数组
  pageJsonConfig: {
    type: Object,
    default: () => ({ template: [], script: {}, style: {} }),
    required: true,
  },
  //组件库配置
  sidebarConfig: {
    type: Array,
    default: () => [],
  },
  //组件属性配置
  componentAttributeConfig: {
    type: Object,
    default: () => ({}),
    required: true,
  },
  canvasComponentMap: {
    type: Object,
    default: () => ({}),
  },
  propertyPanelComponentMap: {
    type: Object,
    default: () => ({}),
  },
  codegenTemplates: {
    type: Object,
    default: () => ({}),
  },
  commonStyleOptions: {
    type: Array,
    default: undefined,
  },
  previewComponentMap: {
    type: Object,
    default: () => ({}),
  },

});

providePageDesigner({
  selectedComponent,
  validationErrors,
  openSlotEditor,
  closeSlotEditor,
  currentEditingSlot,
  pageJsonConfig: toRef(props, "pageJsonConfig"),
  canvasComponentMap: toRef(props, "canvasComponentMap"),
  propertyPanelComponentMap: toRef(props, "propertyPanelComponentMap"),
  codegenTemplates: toRef(props, "codegenTemplates"),
  previewComponentMap: toRef(props, "previewComponentMap"),
  commonStyleOptions: toRef(props, "commonStyleOptions"),
  componentAttributeConfig: toRef(props, "componentAttributeConfig"),
  designCanvasItemComponent: DesignCanvasItem
});


</script>

<style scoped lang="less">
.page-list-designer {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.page-designer-container {
  height: 100%;
  min-height: 100%;
  width: 100%;
  background-color: #ffffff;
}

.center-panel-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.main-design-area {
  height: 100%;
  flex: 1;
  transition: height 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
  background-color: #ffffff;
}

.main-design-area.shrink {
  height: 65%;
}
</style>
