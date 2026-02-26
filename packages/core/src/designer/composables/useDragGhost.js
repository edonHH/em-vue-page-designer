/**
 * 拖拽镜像 (Ghost Element) 逻辑 Hook
 */
export function useDragGhost() {
  
  /**
   * 创建自定义拖拽镜像元素
   * @param {string} title 组件标题
   * @returns {HTMLElement} 镜像元素
   */
  const createGhostElement = (title) => {
    const ghostEl = document.createElement('div');
    ghostEl.textContent = title;
    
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
    iconSpan.innerHTML = '✚'; // 使用一个加号图标表示新增
    iconSpan.style.fontSize = '16px';
    ghostEl.prepend(iconSpan);

    return ghostEl;
  };

  /**
   * 挂载并自动移除镜像元素
   * @param {HTMLElement} ghostEl 镜像元素
   * @param {DragEvent} event 拖拽事件
   * @param {number} [offsetX=20] X轴偏移
   * @param {number} [offsetY=20] Y轴偏移
   */
  const setDragGhost = (ghostEl, event, offsetX = 20, offsetY = 20) => {
    document.body.appendChild(ghostEl);
    
    // 设置拖拽镜像位置
    if (event.dataTransfer) {
      event.dataTransfer.setDragImage(ghostEl, offsetX, offsetY);
    }

    // 在下一帧移除 DOM
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (document.body.contains(ghostEl)) {
          document.body.removeChild(ghostEl);
        }
      }, 0);
    });
  };

  return {
    createGhostElement,
    setDragGhost
  };
}
