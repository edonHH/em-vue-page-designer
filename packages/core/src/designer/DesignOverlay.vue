<template>
  <div class="design-overlay" :style="overlayStyle">
    <!-- 选中高亮: 显示蓝色边框、拖拽手柄和删除按钮 -->
    <div v-if="selectedRect" class="selection-box" :style="selectionStyle">
      <!-- 统一工具栏：始终显示在右上角外部 -->
      <div class="selection-tools" :style="toolsStyle">
        <div class="component-label">{{ selectedLabel }}</div>
        <div class="action-btn drag-btn" title="拖拽" draggable="true" @dragstart="handleDragStart">
          <el-icon><Rank /></el-icon>
        </div>
        <div class="action-btn delete-btn" title="删除" @click.stop="handleDelete">
          <el-icon><Delete /></el-icon>
        </div>
      </div>
    </div>

    <!-- 放置容器高亮: 明确指示当前拖入的目标容器 -->
    <div v-if="dropIndicatorState.visible && dropIndicatorState.parentRect" class="drop-container-highlight" :style="parentIndicatorStyle"></div>

    <!-- 放置指示器: 拖拽过程中显示插入位置的橙色线条 -->
    <div v-if="dropIndicatorState.visible" class="drop-indicator" :style="indicatorStyle"></div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { Rank, Delete } from '@element-plus/icons-vue';
import { usePageDesigner } from './composables/usePageDesigner';
import { useDesignDragDrop } from './composables/useDesignDragDrop';

const props = defineProps({
  rootSelector: {
    type: String,
    default: '.design-canvas-container .canvas-base'
  }
});

// 注入全局选中状态
const { selectedComponent } = usePageDesigner();
const { dropIndicatorState, startDrag } = useDesignDragDrop();

const selectedRect = ref(null);
const overlayEl = ref(null);

/**
 * 获取画布根元素（offset parent）以计算相对位置
 * @returns {Element|null} 画布根元素 DOM
 */
const getCanvasRoot = () => {
  return document.querySelector(props.rootSelector);
};

/**
 * 根据 ID 查找组件 DOM 元素
 * 采用 DOM 属性查询替代注册表查找，避免组件销毁/重建时的竞态条件
   * 并处理属性透传导致的定位元素偏差问题 (查找最近的 .design-component-item)
 * @param {string} id 组件 ID
 * @returns {Element|null} 组件 DOM
 */
const getComponentEl = (id) => {
  if (!id) return null;
  let el = null;
  
  const root = getCanvasRoot();
  if (root) {
    el = root.querySelector(`[data-component-id="${id}"]`) || root.querySelector(`.em-id-${id}`);
  }
  
  // 回退：全局搜索 (仅在没有指定 root 或 root 中未找到时尝试，但需确保找到的元素属于当前 root)
  if (!el && !root) {
    el = document.querySelector(`[data-component-id="${id}"]`) || document.querySelector(`.em-id-${id}`);
  }

  // 确保找到的元素属于当前 root (如果指定了 root)
  if (el && root && !root.contains(el)) {
    return null;
  }

  // 如果找到了元素，尝试向上查找最近的组件容器
  // 优先查找 .design-component-wrapper (新结构)，其次查找 .design-component-item (兼容旧结构)
  if (el) {
    const wrapper = el.closest('.design-component-wrapper') || el.closest('.design-component-item');
    if (wrapper) {
      // 同样确保 wrapper 在 root 内
      if (root && !root.contains(wrapper)) return null;
      return wrapper;
    }
  }

  return el;
};

/**
 * 更新选中组件的高亮框位置和大小
 */
const updateSelectionRect = () => {
  
  if (!selectedComponent.value || !selectedComponent.value.id) {
    selectedRect.value = null;
    return;
  }
  // 通过 DOM 属性查询获取对应的 DOM 元素
  const el = getComponentEl(selectedComponent.value.id);
  if (!el) {
    selectedRect.value = null;
    return;
  }

  const root = getCanvasRoot();
  if (!root) return;

  const rootRect = root.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();

  // 计算相对于容器（canvas-base）的位置
  // 需要减去 canvas-base 的边框宽度 (clientTop/clientLeft)，因为 absolute 定位是相对于 padding box 的
  selectedRect.value = {
    top: elRect.top - rootRect.top - root.clientTop + root.scrollTop, 
    left: elRect.left - rootRect.left - root.clientLeft + root.scrollLeft,
    width: elRect.width,
    height: elRect.height,
  };
};

let currentObservedEl = null;

// ResizeObserver 用于监听选中元素的大小变化
const resizeObserver = new ResizeObserver(() => {
  updateSelectionRect();
});

// 开启对特定元素的监听，并处理旧元素的清理
const startObserving = (el) => {
  // 如果目标元素没有变化，且当前正在监听，则无需操作
  if (currentObservedEl === el && el) return;
  
  // 清理旧元素的监听
  if (currentObservedEl) {
    resizeObserver.unobserve(currentObservedEl);
    currentObservedEl = null;
  }
  
  // 监听新元素
  if (el) {
    resizeObserver.observe(el);
    currentObservedEl = el;
  }
};

// MutationObserver 用于监听容器 DOM 结构变化（例如列表重新排序）
// 同时也用于检测当前选中组件的 DOM 是否被替换
const mutationObserver = new MutationObserver(() => {
  // 检查当前选中的组件 DOM 是否发生了变化 (例如 v-for 重新渲染导致 DOM 替换)
  const el = getComponentEl(selectedComponent.value?.id);
  if (el !== currentObservedEl) {
    startObserving(el);
  }
  updateSelectionRect();
});

// 监听选中的组件变化，自动更新高亮框位置
watch(selectedComponent, async (newVal) => {
  if (newVal && newVal.id) {
    // 使用 flush: 'post' 机制通常更稳健，但在 watch 中手动 await nextTick 也很明确
    await nextTick();
    
    const newEl = getComponentEl(newVal.id);
    startObserving(newEl);
    updateSelectionRect();
    
    // 使用 requestAnimationFrame 确保在浏览器完成重绘后再次校准位置
    // 这比 setTimeout 更精准地捕获渲染完成的时机，且不会引入硬编码延迟
    requestAnimationFrame(() => {
      const finalEl = getComponentEl(newVal.id);
      if (finalEl !== currentObservedEl) {
         startObserving(finalEl);
      }
      updateSelectionRect();
    });
  } else {
    startObserving(null);
    selectedRect.value = null;
  }
}, { deep: true, immediate: true });

onMounted(() => {
  // 监听窗口事件以处理布局变化
  window.addEventListener('resize', updateSelectionRect);
  window.addEventListener('scroll', updateSelectionRect, true);
  
  // 观察容器的结构变化 (添加/删除节点)
  const root = getCanvasRoot();
  if (root) {
    mutationObserver.observe(root, { childList: true, subtree: true });
  }
});

onUnmounted(() => {
  resizeObserver.disconnect();
  mutationObserver.disconnect();
  window.removeEventListener('resize', updateSelectionRect);
  window.removeEventListener('scroll', updateSelectionRect, true);
});

// 计算高亮框的样式
const selectionStyle = computed(() => {
  if (!selectedRect.value) return {};
  return {
    top: `${selectedRect.value.top}px`,
    left: `${selectedRect.value.left}px`,
    width: `${selectedRect.value.width}px`,
    height: `${selectedRect.value.height}px`,
  };
});

// 计算工具栏的样式 (防止溢出)
const toolsStyle = computed(() => {
  const style = {};
  if (!selectedRect.value) return style;

  // 1. 处理左侧溢出 (当组件靠左时，工具栏可能溢出左边界)
  // 默认是 right: 0 (靠组件右侧对齐)
  // 如果组件右边缘距离 Canvas 左边缘 < 220px (预估工具栏宽度)，则强制左对齐
  // 这样工具栏就会从组件左边缘向右延伸，避免溢出到 Canvas 左侧外部
  const rightEdge = selectedRect.value.left + selectedRect.value.width;
  if (rightEdge < 220) {
    style.right = 'auto';
    style.left = '0';
  }

  // 2. 处理顶部溢出 (当组件靠上时，工具栏可能溢出上边界)
  // 如果组件顶部距离 Canvas 顶部 < 30px (工具栏高度 + 缓冲)，则显示在下方
  if (selectedRect.value.top < 30) {
    style.top = '100%';
    style.transform = 'translateY(0)';
    style.borderRadius = '0 0 2px 2px';
  }

  return style;
});

// 计算指示器的样式
const indicatorStyle = computed(() => {
  const root = getCanvasRoot();
  if (!root) return {};
  
  // 指示器位置由 useDesignDragDrop 提供 (基于 clientRect)，需要转换为相对位置
  const rootRect = root.getBoundingClientRect();
  
  return {
    top: `${dropIndicatorState.top - rootRect.top - root.clientTop + root.scrollTop}px`,
    left: `${dropIndicatorState.left - rootRect.left - root.clientLeft + root.scrollLeft}px`,
    width: `${dropIndicatorState.width}px`,
    height: `${dropIndicatorState.height}px`,
    backgroundColor: dropIndicatorState.isAllowed ? '#e6a23c' : '#f56c6c', // 如果不允许，显示红色
  };
});

// 计算目标容器高亮框的样式
const parentIndicatorStyle = computed(() => {
  const root = getCanvasRoot();
  if (!root || !dropIndicatorState.parentRect) return {};
  
  const rootRect = root.getBoundingClientRect();
  const rect = dropIndicatorState.parentRect;
  
  return {
    top: `${rect.top - rootRect.top - root.clientTop + root.scrollTop}px`,
    left: `${rect.left - rootRect.left - root.clientLeft + root.scrollLeft}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  };
});

const overlayStyle = computed(() => {
  return {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none', // 允许点击穿透到下层组件
    zIndex: 999,
    // overflow: 'hidden' // 移除 overflow: hidden，防止高亮框因微小偏移被遮挡
  };
});

/**
 * 计算选中组件的显示标签
 * 优先展示格式：中文标题(组件名)，例如：按钮(ElButton)
 */
const selectedLabel = computed(() => {
  const comp = selectedComponent.value;
  // 如果存在组件且同时拥有 emTitle 和 vueComponent，则使用 emTitle(vueComponent) 格式
  if (comp?.emTitle && comp?.vueComponent) {
    return `${comp.emTitle}(${comp.vueComponent})`;
  }
  // 降级处理：仅展示 vueComponent 或 emTitle，若都无则展示 'Component'
  return comp?.vueComponent || comp?.emTitle || 'Component';
});

/**
 * 处理拖拽开始事件 (点击 Overlay 上的拖拽手柄)
 * 创建一个精美的拖拽镜像元素 (Ghost Element) 并应用
 * @param {DragEvent} e 拖拽事件对象
 */
const handleDragStart = (e) => {
  if (selectedComponent.value) {
    const el = getComponentEl(selectedComponent.value.id);
    if (el) {
      // 派发自定义事件，以便 DesignCanvasItems 可以将其标识为源并处理数据
      el.dispatchEvent(new CustomEvent('design-drag-start', { 
        bubbles: true, 
        detail: { component: selectedComponent.value } 
      }));
    }
    
    // 设置拖拽数据
    e.dataTransfer.effectAllowed = 'move';

    // 创建自定义拖拽镜像 (Ghost Element)
    const ghostEl = document.createElement('div');
    ghostEl.textContent = selectedLabel.value;
    
    // 设置镜像样式：美观的蓝色小标签
    Object.assign(ghostEl.style, {
      position: 'absolute',
      top: '-1000px',
      left: '-1000px',
      padding: '8px 16px',
      background: '#409eff',
      color: '#fff',
      borderRadius: '4px',
      fontSize: '14px',
      fontWeight: '500',
      boxShadow: '0 4px 12px rgba(64, 158, 255, 0.4)',
      pointerEvents: 'none',
      zIndex: '-1',
      whiteSpace: 'nowrap',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    });

    // 添加一个图标
    const iconSpan = document.createElement('span');
    iconSpan.innerHTML = '⠿'; // 使用一个简单的拖拽图标字符
    iconSpan.style.fontSize = '16px';
    ghostEl.prepend(iconSpan);

    document.body.appendChild(ghostEl);
    
    // 设置拖拽镜像位置（鼠标位于镜像中心稍微偏左上方）
    e.dataTransfer.setDragImage(ghostEl, 20, 20);

    // 在下一帧移除 DOM，浏览器已经完成了镜像捕获
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (document.body.contains(ghostEl)) {
          document.body.removeChild(ghostEl);
        }
      }, 0);
    });
  }
};

/**
 * 处理删除事件 (点击 Overlay 上的删除按钮)
 * 派发删除事件，由 DesignCanvasItems 监听并执行删除
 */
const handleDelete = () => {
    const el = getComponentEl(selectedComponent.value.id);
    if (el) {
        // 派发删除事件，由 DesignCanvasItems 监听并执行删除
        el.dispatchEvent(new CustomEvent('design-delete', { 
            bubbles: true,
            detail: { id: selectedComponent.value.id }
        }));
    }
};

</script>

<style scoped lang="less">
.selection-box {
  position: absolute;
  outline: 2px solid #409eff;
  box-sizing: border-box;
  pointer-events: none; // Allow clicks to pass through
  transition: all 0.1s;
}

.selection-tools {
  position: absolute;
  right: 0;
  top: 0;
  transform: translateY(-100%);
  display: flex;
  align-items: center;
  background-color: #409eff;
  height: 24px;
  border-radius: 2px 2px 0 0;
  pointer-events: auto;
  overflow: hidden;
  white-space: nowrap;
  z-index: 10;
}

.component-label {
  color: white;
  font-size: 12px;
  padding: 0 8px;
  line-height: 24px;
  user-select: none;
}

.action-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background-color: #66b1ff;
}

.drag-btn {
  cursor: move;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.delete-btn {
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.drop-indicator {
  position: absolute;
  background-color: #E6A23C;
  pointer-events: none;
  z-index: 998;
  box-shadow: 0 0 4px 1px rgba(230, 162, 60, 0.6);
  transition: all 0.1s ease-out;
}

.drop-container-highlight {
  position: absolute;
  border: 1px dashed #E6A23C;
  background-color: rgba(230, 162, 60, 0.05);
  pointer-events: none;
  z-index: 997;
  box-sizing: border-box;
  transition: all 0.1s ease-out;
}
</style>
