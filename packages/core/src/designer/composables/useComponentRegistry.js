const componentElMap = new Map(); // id -> { el: HTMLElement, instanceId: Symbol|null }

/**
 * 组件注册表 Hook，用于管理组件 ID 与 DOM 元素的映射
 */
export function useComponentRegistry() {
  /**
   * 注册组件 DOM 元素
   * @param {string} id 组件唯一标识
   * @param {HTMLElement} el 组件对应的 DOM 元素
   * @param {Symbol} [instanceId] 组件实例唯一标识 (防止 DOM 复用导致的误删)
   */
  const registerComponent = (id, el, instanceId = null) => {
    if (id && el) {
      componentElMap.set(id, { el, instanceId });
    }
  };

  /**
   * 注销组件 DOM 元素
   * @param {string} id 组件唯一标识
   * @param {HTMLElement} [el] 组件对应的 DOM 元素（可选，用于匹配校验）
   * @param {Symbol} [instanceId] 组件实例唯一标识
   */
  const unregisterComponent = (id, el, instanceId = null) => {
    if (id) {
      const entry = componentElMap.get(id);
      if (!entry) {
        // console.warn(`[ComponentRegistry] 尝试注销不存在的组件: ${id}`);
        return;
      }

      // 1. 如果提供了 instanceId，必须匹配才删除 (最严格/安全)
      if (instanceId) {
        if (entry.instanceId === instanceId) {
          // console.log(`[ComponentRegistry] 成功注销组件: ${id}, instanceId: ${String(instanceId)}`);
          componentElMap.delete(id);
        } else {
          // console.log(`[ComponentRegistry] 拒绝注销组件: ${id}. 原因: 实例 ID 不匹配 (当前: ${String(entry.instanceId)}, 尝试注销: ${String(instanceId)})`);
        }
        return;
      }

      // 2. 如果提供了 el，匹配 el 才删除 (兼容旧逻辑)
      if (el) {
        if (entry.el === el) {
          componentElMap.delete(id);
        }
      } else {
        // 3. 强制删除
        componentElMap.delete(id);
      }
    }
  };

  /**
   * 获取组件 DOM 元素
   * @param {string} id 组件唯一标识
   * @returns {HTMLElement|undefined} 组件对应的 DOM 元素
   */
  const getComponentEl = (id) => {
    const entry = componentElMap.get(id);
    return entry ? entry.el : undefined;
  };

  return {
    registerComponent,
    unregisterComponent,
    getComponentEl,
  };
}
