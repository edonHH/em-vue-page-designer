import { onMounted, onUnmounted, nextTick, watch, unref } from 'vue';
import _ from 'lodash';
import { ElMessage } from 'element-plus';
import { useDesignDragDrop } from './useDesignDragDrop';
import { usePageDesigner } from './usePageDesigner';
import { generateId } from '../utils/idGenerator';

/**
 * 设计画布拖放功能 Composable
 * 封装了 Drop Zone 的初始化、拖拽事件处理、放置逻辑等
 * 
 * @param {import('vue').Ref<HTMLElement|Object>} containerRef 容器元素的 Ref (可以是 DOM 元素或组件实例)
 * @param {import('vue').Ref<Array>} listModel 绑定的子组件列表 Ref (computed 或 ref)
 * @param {Object} options 配置项
 * @param {'horizontal'|'vertical'|'auto'} [options.direction='auto'] 布局方向
 * @param {Function} [options.getCloneContext] 获取克隆组件时的额外上下文数据 (如 tablePaths)
 * @param {Function} [options.resolveTarget] 自定义目标元素解析函数 (默认返回 containerRef)
 * @param {Object} [options.style={}] 应用于 Drop Zone 的样式
 * @param {string} [options.emptyClass=''] 当列表为空时应用的 CSS 类名
 * @param {import('vue').Ref<Object>|Object} [options.slotConfig=null] 插槽配置
 * @param {import('vue').Ref<Object>|Object} [options.parentComponent=null] 父组件
 * @returns {{ initDropZone: Function, removeDropZone: Function }}
 */
export function useDesignCanvasDroppable(containerRef, listModel, options = {}) {
  const { 
    direction = 'auto', 
    getCloneContext = () => ({}),
    resolveTarget = (el) => el,
    style = {},
    emptyClass = '',
    slotConfig = null,
    parentComponent = null
  } = options;

  const { draggedItem, dragType, dragSourceList, updateDropIndicator, hideDropIndicator, endDrag, startDrag } = useDesignDragDrop();
  const { selectedComponent, pageJsonConfig } = usePageDesigner();
  
  let parentEl = null;

  const normalizeStr = (v) => (v == null ? '' : String(v)).trim();

  /**
   * 获取插槽配置的原始值
   * @returns {Object|null} 插槽配置对象
   */
  const getSlotConfigValue = () => unref(slotConfig);

  /**
   * 获取父组件的原始值
   * @returns {Object|null} 父组件对象
   */
  const getParentComponentValue = () => unref(parentComponent);



  /**
   * 检查当前组件是否允许放入当前插槽
   * @param {Object} item 待放入的组件对象
   * @returns {boolean} 是否允许
   */
  const isDropAllowed = (item) => {
    // 1. 检查插槽的 canDrag 配置 (父级限制子级)
    const sc = getSlotConfigValue();
    const canDrag = sc && Array.isArray(sc.canDrag) ? sc.canDrag : null;
    
    // 如果有 canDrag 配置，先校验它
    if (canDrag && canDrag.length > 0) {
      const emKey = normalizeStr(item && item.emKey);
      const panelComponent = normalizeStr(item && item.panelComponent);
      const canvasComponent = normalizeStr(item && item.canvasComponent);
      const vueComponent = normalizeStr(item && item.vueComponent);
      const libraryName = normalizeStr(item && item.libraryName);

      const isChildAllowed = canDrag.some((allowed) => {
        const allow = normalizeStr(allowed);
        if (!allow) return false;
        if (emKey && (emKey === allow || emKey.startsWith(allow))) return true;
        return (
          (panelComponent && panelComponent === allow) ||
          (canvasComponent && canvasComponent === allow) ||
          (vueComponent && vueComponent === allow) ||
          (libraryName && libraryName === allow)
        );
      });
      
      if (!isChildAllowed) return false;
    }

    // 2. 检查组件的 parentLimit 配置 (子级限制父级)
    const parentLimit = item && Array.isArray(item.parentLimit) ? item.parentLimit : null;
    if (parentLimit && parentLimit.length > 0) {
      const parent = getParentComponentValue();
      // 如果没有父组件（顶层画布），默认不允许放置受限组件
      if (!parent) return false;

      const pEmKey = normalizeStr(parent.emKey);
      const pPanelComponent = normalizeStr(parent.panelComponent);
      const pCanvasComponent = normalizeStr(parent.canvasComponent);
      const pLibraryName = normalizeStr(parent.libraryName);
      
      const isParentAllowed = parentLimit.some((allowed) => {
          const allow = normalizeStr(allowed);
          if (!allow) return false;
          // 支持前缀匹配 emKey
          if (pEmKey && (pEmKey === allow || pEmKey.startsWith(allow))) return true;
          return (
              (pPanelComponent && pPanelComponent === allow) ||
              (pCanvasComponent && pCanvasComponent === allow) ||
              (pLibraryName && pLibraryName === allow)
          );
      });
      
      if (!isParentAllowed) return false;
    }

    return true;
  };

  /**
   * 获取拒绝放置的原因
   * @param {Object} item 待放入的组件对象
   * @returns {string} 拒绝原因，为空字符串表示允许放置
   */
  const getRejectReason = (item) => {
    if (!isDropAllowed(item)) return '该插槽不支持拖入当前组件';
    return '';
  };

  /**
   * 过滤有效的子元素 (排除 Overlay, Indicator 和隐藏元素)
   * @param {HTMLElement} parent 父级 DOM 元素
   * @returns {Array<HTMLElement>} 有效的子元素数组
   */
  const getValidChildren = (parent) => {
    return Array.from(parent.children).filter(child => {
      if (child.classList.contains('design-overlay') || child.classList.contains('drop-indicator')) return false;
      // 排除 display: none 的元素 (如 markerRef)
      if (window.getComputedStyle(child).display === 'none') return false;
      return true;
    });
  };

  /**
   * 计算放置索引
   * @param {DragEvent} e 拖拽事件对象
   * @returns {number} 放置的目标索引位置
   */
  const calculateDropIndex = (e) => {
    if (!parentEl) return listModel.value.length;

    const children = getValidChildren(parentEl);

    if (children.length === 0) return 0;

    const mouseX = e.clientX;
    const mouseY = e.clientY;
    
    // 确定布局方向
    let isRow = false;
    if (direction === 'horizontal') {
        isRow = true;
    } else if (direction === 'vertical') {
        isRow = false;
    } else {
        // auto detect
        const parentStyle = window.getComputedStyle(parentEl);
        isRow = parentStyle.display === 'flex' && parentStyle.flexDirection === 'row';
    }

    for (let i = 0; i < children.length; i++) {
      const rect = children[i].getBoundingClientRect();
      
      if (isRow) {
          const centerX = rect.left + rect.width / 2;
          if (mouseX < centerX) return i;
      } else {
          const centerY = rect.top + rect.height / 2;
          if (mouseY < centerY) return i;
      }
    }

    return children.length;
  };

  /**
   * 处理拖拽悬浮事件
   * @param {DragEvent} e 拖拽事件对象
   */
  const handleDragOver = (e) => {
    if (!draggedItem.value) return;
    e.preventDefault();
    e.stopPropagation();

    const item = draggedItem.value;
    const rejectReason = getRejectReason(item);
    
    // 即使不允许放置，也允许拖拽经过（以便显示红色指示器）
    // 但如果完全不允许拖拽（例如 dropEffect 设为 none），浏览器可能不触发 drop
    // 所以这里保持 copy/move，但在 updateDropIndicator 中标记 invalid
    if (rejectReason) {
      e.dataTransfer.dropEffect = dragType.value === 'new' ? 'copy' : 'move';
    }

    const parentRect = parentEl.getBoundingClientRect();
    const index = calculateDropIndex(e);
    
    const children = getValidChildren(parentEl);

    // 标记是否允许放置
    const isAllowed = !rejectReason;

    if (children.length === 0) {
       updateDropIndicator({
           top: parentRect.top,
           left: parentRect.left,
           width: parentRect.width,
           height: direction === 'horizontal' ? parentRect.height : 2,
       }, parentRect, isAllowed);
       return;
    }
    
    // 确定布局方向 (用于指示器显示)
    let isRow = false;
    if (direction === 'horizontal') {
        isRow = true;
    } else if (direction === 'vertical') {
        isRow = false;
    } else {
        const parentStyle = window.getComputedStyle(parentEl);
        isRow = parentStyle.display === 'flex' && parentStyle.flexDirection === 'row';
    }

    if (index < children.length) {
        const el = children[index];
        const rect = el.getBoundingClientRect();
        
        let targetTop = rect.top;
        let targetLeft = rect.left;
        
        // 尝试获取前一个元素，计算中间位置
        if (index > 0) {
            const prevEl = children[index - 1];
            const prevRect = prevEl.getBoundingClientRect();
            
            if (isRow) {
                targetLeft = (prevRect.right + rect.left) / 2;
            } else {
                targetTop = (prevRect.bottom + rect.top) / 2;
            }
        } else {
             // 第一个元素之前，稍微偏移
             if (isRow) {
                 targetLeft = rect.left - 4;
             } else {
                 targetTop = rect.top - 4;
             }
        }
        
        if (isRow) {
            updateDropIndicator({ 
                top: rect.top + 4, 
                left: targetLeft - 1, 
                width: 2, 
                height: Math.max(rect.height - 8, 2) 
            }, parentRect, isAllowed);
        } else {
            updateDropIndicator({ 
                top: targetTop - 1, 
                left: rect.left + 4, 
                width: Math.max(rect.width - 8, 2), 
                height: 2 
            }, parentRect, isAllowed);
        }
    } else {
        const el = children[children.length - 1];
        const rect = el.getBoundingClientRect();
        
        if (isRow) {
            updateDropIndicator({ 
                top: rect.top + 4, 
                left: rect.right + 4, 
                width: 2, 
                height: Math.max(rect.height - 8, 2) 
            }, parentRect, isAllowed);
        } else {
            updateDropIndicator({ 
                top: rect.bottom + 4, 
                left: rect.left + 4, 
                width: Math.max(rect.width - 8, 2), 
                height: 2 
            }, parentRect, isAllowed);
        }
    }
  };

  /**
   * 处理拖拽离开事件
   * @param {DragEvent} e 拖拽事件对象
   */
  const handleDragLeave = (e) => {
      // 防止进入子元素时误隐藏 (relatedTarget 是进入的元素)
      if (parentEl.contains(e.relatedTarget)) return;
      hideDropIndicator();
  };

  /**
   * 处理删除组件事件
   * @param {CustomEvent} e 自定义事件对象
   */
  const handleDeleteEvent = (e) => {
    const id = e.detail && e.detail.id;
    if (!id) return;
    
    const list = listModel.value;
    const index = list.findIndex(item => item.id === id);
    if (index !== -1) {
      list.splice(index, 1);
      
      if (selectedComponent.value && selectedComponent.value.id === id) {
         selectedComponent.value = list[Math.max(0, index - 1)] || {};
      }
      
      e.stopPropagation();
    }
  };

  /**
   * 处理开始拖拽事件
   * @param {CustomEvent} e 自定义事件对象
   */
  const handleDragStartEvent = (e) => {
    const component = e.detail && e.detail.component;
    if (!component) return;
    
    // FIX: 检查组件是否在当前列表中
    // 容器组件触发事件时，内部的 DesignCanvasItems 也会收到事件 (因为它监听了容器元素)
    // 但容器组件本身属于父级列表，不属于内部列表
    const list = listModel.value;
    const isMyChild = list && list.some(item => item.id === component.id);

    if (!isMyChild) {
      return; // 让事件继续冒泡
    }
    
    startDrag(component, 'move', listModel.value);
    e.stopPropagation();
  };

  /**
   * 处理放置事件
   * @param {DragEvent} e 拖拽事件对象
   */
  const handleDrop = (e) => {
    if (!draggedItem.value) return;
    e.preventDefault();
    e.stopPropagation();

    const index = calculateDropIndex(e);
    const item = draggedItem.value;
    const list = listModel.value;

    const rejectReason = getRejectReason(item);
    if (rejectReason) {
      ElMessage.warning(rejectReason);
      endDrag();
      hideDropIndicator();
      return;
    }

    // 获取上下文数据 (如 tablePaths)
    const contextData = getCloneContext(item);

    if (dragType.value === 'new') {
      const newItem = cloneComponent(item, contextData);
      list.splice(index, 0, newItem);
      
      // 同步双向绑定的变量到 script.data
      // FIX: 仅当属性类型为 'new' 时自动创建变量
      if (newItem.attributeSettings && pageJsonConfig.value) {
        if (!pageJsonConfig.value.script) pageJsonConfig.value.script = {};
        if (!pageJsonConfig.value.script.data) pageJsonConfig.value.script.data = {};
        
        Object.entries(newItem.attributeSettings).forEach(([key, settings]) => {
          // 只有 isModelValue 且 type 为 'new' 时才写入 script.data
          if (settings.isModelValue && settings.type === 'new') {
            const varName = (newItem.emKey || newItem.id) + _.upperFirst(key);
            const val = newItem.attributes[key];
            pageJsonConfig.value.script.data[varName] = val;
          }
        });
      }

      selectedComponent.value = newItem;
    } else if (dragType.value === 'move') {
      const sourceList = dragSourceList.value;
      if (sourceList) {
        const oldIndex = sourceList.findIndex(i => i.id === item.id);
        if (oldIndex !== -1) {
          sourceList.splice(oldIndex, 1);
          
          let targetIndex = index;
          if (sourceList === list && oldIndex < index) {
              targetIndex = index - 1;
          }
          
          // 合并上下文数据
          Object.assign(item, contextData);
          
          list.splice(targetIndex, 0, item);
          selectedComponent.value = item;
        }
      }
    }

    endDrag();
  };

/**
 * 克隆组件
 * @param {Object} component 待克隆的组件对象
 * @param {Object} [extraData={}] 额外的扩展数据
 * @returns {Object} 克隆后的新组件对象
 */
const cloneComponent = (component, extraData = {}) => {
  return _.cloneDeep({
    ...component,
    id: generateId(),
    styles: {
      className: component.emKey || '',
      properties: {}
    },
    ...extraData
  });
};

  /**
   * 初始化 Drop Zone
   */
  const initDropZone = () => {
    if (containerRef.value) {
      // 兼容组件 Ref ($el) 和 DOM Ref
      const el = containerRef.value.$el || containerRef.value;
      parentEl = resolveTarget(el);
    }

    if (parentEl) {
      parentEl.classList.add('design-list-container');
      
      // 应用自定义样式
      Object.assign(parentEl.style, style);
      
      // 初始化空状态
      if (emptyClass) {
        if (listModel.value.length === 0) {
          parentEl.classList.add(emptyClass);
        } else {
          parentEl.classList.remove(emptyClass);
        }
      }

      parentEl.addEventListener('dragover', handleDragOver);
      parentEl.addEventListener('dragleave', handleDragLeave);
      parentEl.addEventListener('drop', handleDrop);
      
      parentEl.addEventListener('design-delete', handleDeleteEvent);
      parentEl.addEventListener('design-drag-start', handleDragStartEvent);
    }
  };

  /**
   * 移除 Drop Zone
   */
  const removeDropZone = () => {
    if (parentEl) {
      parentEl.classList.remove('design-list-container');
      if (emptyClass) {
        parentEl.classList.remove(emptyClass);
      }
      parentEl.removeEventListener('dragover', handleDragOver);
      parentEl.removeEventListener('dragleave', handleDragLeave);
      parentEl.removeEventListener('drop', handleDrop);
      parentEl.removeEventListener('design-delete', handleDeleteEvent);
      parentEl.removeEventListener('design-drag-start', handleDragStartEvent);
    }
  };

  // 监听列表变化，更新空状态
  watch(() => listModel.value.length, (newLen) => {
    if (parentEl && emptyClass) {
      if (newLen === 0) {
        parentEl.classList.add(emptyClass);
      } else {
        parentEl.classList.remove(emptyClass);
      }
    }
  });

  onMounted(() => {
    nextTick(() => {
      initDropZone();
    });
  });

  onUnmounted(() => {
    removeDropZone();
  });

  return {
      initDropZone,
      removeDropZone
  };
}
