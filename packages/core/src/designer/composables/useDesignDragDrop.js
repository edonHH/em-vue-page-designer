import { ref, reactive } from 'vue';

// 拖拽全局状态
const draggedItem = ref(null);
const dragType = ref(null); // 'new' (新增) | 'move' (移动)
const dragSourceList = ref(null); // 项目来源列表（用于移动操作时从源列表移除）

// 放置指示器状态 (Drop Indicator)
const dropIndicatorState = reactive({
  visible: false,
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  parentRect: null, // 放置目标容器的位置信息
  targetListId: null, // 标识显示指示器的列表
  isAllowed: true, // 是否允许放置
});

// 当前放置目标信息
const currentDropTarget = reactive({
  list: null, // 正在放入的数组
  index: -1,
});

/**
 * 设计器拖拽功能 Hook，提供全局拖拽状态管理
 */
export function useDesignDragDrop() {
  
  /**
   * 开始拖拽
   * @param {Object} item 正在拖拽的组件对象
   * @param {'new'|'move'} type 拖拽类型：'new' (从库新增), 'move' (画布内移动)
   * @param {Array} [sourceList] 来源列表（移动操作时必传，用于从原位置移除）
   */
  const startDrag = (item, type, sourceList = null) => {
    draggedItem.value = item;
    dragType.value = type;
    dragSourceList.value = sourceList;
  };

  /**
   * 结束拖拽，重置所有拖拽相关的全局状态
   */
  const endDrag = () => {
    draggedItem.value = null;
    dragType.value = null;
    dragSourceList.value = null;
    hideDropIndicator();
    currentDropTarget.list = null;
    currentDropTarget.index = -1;
  };

  /**
   * 更新放置指示器 (Drop Indicator) 的位置和尺寸
   * @param {Object} rect 指示器的位置信息 {top, left, width, height}
   * @param {Object} [parentRect] 放置目标容器的位置信息
   * @param {boolean} [isAllowed=true] 是否允许放置
   */
  const updateDropIndicator = (rect, parentRect = null, isAllowed = true) => {
    dropIndicatorState.visible = true;
    dropIndicatorState.top = rect.top;
    dropIndicatorState.left = rect.left;
    dropIndicatorState.width = rect.width;
    dropIndicatorState.height = rect.height;
    dropIndicatorState.parentRect = parentRect;
    dropIndicatorState.isAllowed = isAllowed;
  };

  /**
   * 隐藏放置指示器
   */
  const hideDropIndicator = () => {
    dropIndicatorState.visible = false;
    dropIndicatorState.parentRect = null;
  };

  return {
    draggedItem,
    dragType,
    dragSourceList,
    dropIndicatorState,
    currentDropTarget,
    startDrag,
    endDrag,
    updateDropIndicator,
    hideDropIndicator,
  };
}
