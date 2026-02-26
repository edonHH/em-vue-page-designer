// 导出页面设计器组件
export { default as EmPageDesigner } from './components/PageDesigner.vue'
// 导出 Vue 代码生成器
export { generateVueCode as emGenerateVueCode, DEFAULT_TEMPLATES as EM_DEFAULT_TEMPLATES } from './designer/codegen/vueTemplateGenerator.js'

// 导出 Composables
export { useDesignCanvasDroppable as emUseDesignCanvasDroppable } from './designer/composables/useDesignCanvasDroppable.js'
export { useDesignDragDrop as emUseDesignDragDrop } from './designer/composables/useDesignDragDrop.js'
export { useComponentClone as emUseComponentClone } from './designer/composables/useComponentClone.js'
export { useDragGhost as emUseDragGhost } from './designer/composables/useDragGhost.js'
export { useComponentRegistry as emUseComponentRegistry } from './designer/composables/useComponentRegistry.js'
export { usePageDesigner as emUsePageDesigner } from './designer/composables/usePageDesigner.js'

// 导出内部组件 (如果 Adapter 需要)
export { default as EmDesignCanvasItem } from './designer/DesignCanvasItem.vue'
