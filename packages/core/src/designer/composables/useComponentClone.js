import _ from "lodash";
import { generateId } from "../utils/idGenerator";

/**
 * 组件克隆逻辑 Hook
 * 提供组件克隆、唯一 ID 生成、属性初始化等功能
 * 
 * @returns {{ cloneComponent: Function }}
 */
export function useComponentClone() {

  /**
   * 递归检查并生成唯一的组件 emKey
   * @param {Object} copyComponent 克隆中的组件
   * @param {number} index 重名索引
   * @param {string} initEmKey 原始 emKey
   * @param {Object<string, Object>} keyMap 组件键值映射表
   * @returns {Object} 更新了 emKey 的组件
   */
  const ensureUniqueKey = (copyComponent, index, initEmKey, keyMap) => {
    if (keyMap && keyMap[copyComponent.emKey]) {
      copyComponent.emKey = initEmKey + (index + 1);
      return ensureUniqueKey(copyComponent, index + 1, initEmKey, keyMap);
    }
    return copyComponent;
  };

  /**
   * 初始化组件属性配置
   * @param {Object} component 组件对象
   * @param {Object<string, Object>} attributeConfig 属性配置定义
   */
  const initComponentAttributes = (component, attributeConfig) => {
    if (!component.attributeSettings) {
      component.attributeSettings = {};
    }

    const config = attributeConfig[component.panelComponent];
    if (component.attributes) {
      Object.keys(component.attributes).forEach((key) => {
        const attrConfig = config?.attributes?.[key];
        
        if (attrConfig && attrConfig.attributeSettings) {
          component.attributeSettings[key] = _.cloneDeep(attrConfig.attributeSettings);
            // 对于 new 类型：预设属性值为变量名（自动创建）
            if (component.attributeSettings[key].type === 'new') {
              component.attributes[key] = component.emKey + _.upperFirst(key);
            }
        } else {
          component.attributeSettings[key] = { type: 'static' };
        }
      });
    }
  };

  /**
   * 递归克隆组件的插槽子组件
   * @param {Object} component 组件对象
   * @param {Object} options 配置项
   * @param {Object<string, Object>} [options.keyMap] 组件键值映射表
   * @param {Object<string, Object>} [options.attributeConfig] 属性配置定义
   */
  const cloneSlotChildren = (component, { keyMap, attributeConfig } = {}) => {
    if (!component.slots || !Array.isArray(component.slots)) {
      return;
    }

    component.slots.forEach(slot => {
      if (slot.children && Array.isArray(slot.children)) {
        slot.children = slot.children.map(child => {
          // 为子组件生成新的 id 和 emKey
          const initEmKey = child.emKey;
          const clonedChild = _.cloneDeep({
            ...child,
            id: generateId(),
          });

          // 初始化属性
          if (attributeConfig) {
            initComponentAttributes(clonedChild, attributeConfig);
          }

          // 确保 Key 唯一
          const uniqueChild = ensureUniqueKey(clonedChild, 0, initEmKey, keyMap);

          // 更新映射表
          if (keyMap) {
            keyMap[uniqueChild.emKey] = uniqueChild;
          }

          // 递归处理子组件的插槽
          cloneSlotChildren(uniqueChild, { keyMap, attributeConfig });

          return uniqueChild;
        });
      }
    });
  };

  /**
   * 克隆组件并生成唯一 ID 和 emKey
   * @param {Object} component 待克隆的组件
   * @param {Object} options 配置项
   * @param {Object<string, Object>} [options.keyMap] 组件键值映射表
   * @param {Object<string, Object>} [options.attributeConfig] 属性配置定义
   * @returns {Object} 克隆后的新组件
   */
  const cloneComponent = (component, { keyMap, attributeConfig } = {}) => {
    const initEmKey = component.emKey;
    const copyComponent = _.cloneDeep({
      ...component,
      id: generateId(), // 使用安全的 ID 生成器
    });

    // 初始化属性
    if (attributeConfig) {
      initComponentAttributes(copyComponent, attributeConfig);
    }

    // 确保 Key 唯一
    const uniqueComponent = ensureUniqueKey(copyComponent, 0, initEmKey, keyMap);
    
    // 更新映射表
    if (keyMap) {
      keyMap[uniqueComponent.emKey] = uniqueComponent;
    }

    // 递归处理子组件
    cloneSlotChildren(uniqueComponent, { keyMap, attributeConfig });

    return uniqueComponent;
  };

  return {
    cloneComponent
  };
}
