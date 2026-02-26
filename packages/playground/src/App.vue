<template>
  <div class="demo-app">
    <EmPageDesigner ref="designerRef" :pageJsonConfig="pageJsonConfig"
      :sidebarConfig="sidebarConfig"
      :componentAttributeConfig="componentAttributeConfig" :canvasComponentMap="canvasComponentMap"
      :propertyPanelComponentMap="propertyPanelComponentMap"
      :commonStyleOptions="commonStyleOptions" :previewComponentMap="previewComponentMap" />
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { EmPageDesigner } from 'em-vue-page-designer'
import {
  basicLibrary, formLibrary, dataLibrary, othersLibrary, htmlLibrary, navigationLibrary, feedbackLibrary,
  basicAttribute, formAttribute, dataAttribute, othersAttribute, navigationAttribute, feedbackAttribute,
  EmPageElTable, EmPageElTableColumn, EmPageText, EmIcon,
  EmTableColumnsPanel, EmObjectFormPanel, EmObjectEditor, EmArrayEditor, EmRulesEditor, EmIconSelector,
  EmPageElDescriptions, EmPageElDescriptionsItem, EmPageElCarousel, EmPageElCarouselItem,
  EmPageElTimeline, EmPageElTimelineItem, EmPageElDialog, EmPageElDrawer,
} from '@em-designer/element-plus-adapter'
import { Box, Platform } from '@element-plus/icons-vue'

const designerRef = ref(null)

// 构造侧边栏配置
const sidebarConfig = ref([
  {
    name: 'library',
    title: '组件',
    icon: Box,
    data: {
      "基础组件": basicLibrary,
      "表单组件": formLibrary,
      "数据组件": dataLibrary,
      "导航组件": navigationLibrary,
      "反馈组件": feedbackLibrary,
      "其他组件": othersLibrary
    }
  },
  {
    name: 'html',
    title: 'HTML',
    icon: Platform,
    data: {
      "HTML组件": htmlLibrary
    }
  }
])

//组件设置的属性json
const componentAttributeConfig = ref({
  ...basicAttribute,
  ...formAttribute,
  ...dataAttribute,
  ...othersAttribute,
  ...navigationAttribute,
  ...feedbackAttribute
})
const canvasComponentMap = {
  EmPageElTable,
  EmPageElTableColumn,
  EmPageText,
  EmIcon,
  EmPageElDescriptions,
  EmPageElDescriptionsItem,
  EmPageElCarousel,
  EmPageElCarouselItem,
  EmPageElTimeline,
  EmPageElTimelineItem,
  EmPageElDialog,
  EmPageElDrawer,
};
const propertyPanelComponentMap = {
  EmTableColumnsPanel,
  EmObjectFormPanel,
  EmObjectEditor,
  EmArrayEditor,
  EmRulesEditor,
  EmIconSelector,
};
const previewComponentMap = {
  EmIcon,
};

const commonStyleOptions = [
  { label: '宽度', value: 'width', defaultValue: '100%' },
  { label: '高度', value: 'height', defaultValue: '32px' },
  { label: '背景色', value: 'background-color', defaultValue: '#ffffff' },
  { label: '字体颜色', value: 'color', defaultValue: '#333333' },
  { label: '字体大小', value: 'font-size', defaultValue: '14px' },
  { label: '圆角', value: 'border-radius', defaultValue: '4px' },
  { label: '内边距', value: 'padding', defaultValue: '8px' },
  { label: '外边距', value: 'margin', defaultValue: '0' }
]

//当前表单设计的json
const pageJsonConfig = ref({
  template:[],
  script:{
    data:{
      "string":"",

      "number":0,

      "boolean":false,

      "array":[],

      "object":{}
    }
  } ,
  style:{}
})
const lastSave = ref('')

</script>
<style>
body {
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>

<style scoped>
.demo-app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}
</style>
