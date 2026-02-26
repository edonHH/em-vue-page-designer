import { inject, provide, ref } from 'vue';

// 定义注入键名，使用字符串以保持兼容性
const KEYS = {
  SELECTED_COMPONENT: 'selectedComponent', // 当前选中的组件实例
  PAGE_JSON_CONFIG: 'pageJsonConfig', // 页面整体 JSON 配置
  ROOT_CONFIG: 'rootConfig', // 根配置（通常与 PAGE_JSON_CONFIG 相同，用于 DesignCanvasItem 递归）
  VALIDATION_ERRORS: 'validationErrors', // 校验错误信息集合
  COMPONENT_ATTRIBUTE_CONFIG: 'componentAttributeConfig', // 组件属性配置表（定义各组件的可配置属性）
  CANVAS_COMPONENT_MAP: 'canvasComponentMap', // 画布组件映射表（用于渲染设计态组件）
  PROPERTY_PANEL_COMPONENT_MAP: 'propertyPanelComponentMap', // 属性面板组件映射表（用于渲染属性编辑器）
  CODEGEN_TEMPLATES: 'codegenTemplates', // 代码生成模板集合
  PREVIEW_COMPONENT_MAP: 'previewComponentMap', // 预览组件映射表（用于预览态渲染）
  COMMON_STYLE_OPTIONS: 'commonStyleOptions', // 公共样式选项配置
  OPEN_SLOT_EDITOR: 'openSlotEditor', // 打开插槽编辑器的方法
  CLOSE_SLOT_EDITOR: 'closeSlotEditor', // 关闭插槽编辑器的方法
  CURRENT_EDITING_SLOT: 'currentEditingSlot', // 当前正在编辑的插槽信息
  DESIGN_CANVAS_ITEM_COMPONENT: 'designCanvasItemComponent' // DesignCanvasItem 组件构造函数（用于解决循环引用或动态注入）
};

/**
 * 获取设计器状态
 * @returns {Object} 设计器上下文对象
 */
export function usePageDesigner() {
  return {
    selectedComponent: inject(KEYS.SELECTED_COMPONENT, ref({})),
    pageJsonConfig: inject(KEYS.PAGE_JSON_CONFIG, ref({ template: [] })),
    rootConfig: inject(KEYS.ROOT_CONFIG, ref({})),
    validationErrors: inject(KEYS.VALIDATION_ERRORS, ref({})),
    componentAttributeConfig: inject(KEYS.COMPONENT_ATTRIBUTE_CONFIG, ref({})),
    canvasComponentMap: inject(KEYS.CANVAS_COMPONENT_MAP, ref({})),
    propertyPanelComponentMap: inject(KEYS.PROPERTY_PANEL_COMPONENT_MAP, ref({})),
    codegenTemplates: inject(KEYS.CODEGEN_TEMPLATES, ref({})),
    previewComponentMap: inject(KEYS.PREVIEW_COMPONENT_MAP, ref({})),
    commonStyleOptions: inject(KEYS.COMMON_STYLE_OPTIONS, undefined),
    openSlotEditor: inject(KEYS.OPEN_SLOT_EDITOR, () => {}),
    closeSlotEditor: inject(KEYS.CLOSE_SLOT_EDITOR, () => {}),
    currentEditingSlot: inject(KEYS.CURRENT_EDITING_SLOT, ref(null)),
    designCanvasItemComponent: inject(KEYS.DESIGN_CANVAS_ITEM_COMPONENT, null)
  };
}

/**
 * 提供设计器状态
 * @param {Object} state 包含所有状态的对象
 */
export function providePageDesigner(state) {
  const {
    selectedComponent,
    pageJsonConfig,
    validationErrors,
    componentAttributeConfig,
    canvasComponentMap,
    propertyPanelComponentMap,
    codegenTemplates,
    previewComponentMap,
    commonStyleOptions,
    openSlotEditor,
    closeSlotEditor,
    currentEditingSlot,
    designCanvasItemComponent
  } = state;

  if (selectedComponent) provide(KEYS.SELECTED_COMPONENT, selectedComponent);
  if (pageJsonConfig) {
    provide(KEYS.PAGE_JSON_CONFIG, pageJsonConfig);
    provide(KEYS.ROOT_CONFIG, pageJsonConfig); // 别名注入
  }
  if (validationErrors) provide(KEYS.VALIDATION_ERRORS, validationErrors);
  if (componentAttributeConfig) provide(KEYS.COMPONENT_ATTRIBUTE_CONFIG, componentAttributeConfig);
  if (canvasComponentMap) provide(KEYS.CANVAS_COMPONENT_MAP, canvasComponentMap);
  if (propertyPanelComponentMap) provide(KEYS.PROPERTY_PANEL_COMPONENT_MAP, propertyPanelComponentMap);
  if (codegenTemplates) provide(KEYS.CODEGEN_TEMPLATES, codegenTemplates);
  if (commonStyleOptions) provide(KEYS.COMMON_STYLE_OPTIONS, commonStyleOptions);
  if (previewComponentMap) provide(KEYS.PREVIEW_COMPONENT_MAP, previewComponentMap);
  if (openSlotEditor) provide(KEYS.OPEN_SLOT_EDITOR, openSlotEditor);
  if (closeSlotEditor) provide(KEYS.CLOSE_SLOT_EDITOR, closeSlotEditor);
  if (currentEditingSlot) provide(KEYS.CURRENT_EDITING_SLOT, currentEditingSlot);
  if (designCanvasItemComponent) provide(KEYS.DESIGN_CANVAS_ITEM_COMPONENT, designCanvasItemComponent);
}
