<template>
  <div class="component-library-wrapper">
    <!-- 左侧侧边栏 Tabs -->
    <div class="library-sidebar">
      <!-- 遍历外部传入的 sidebarConfig -->
      <div 
        v-for="tab in sidebarConfig"
        :key="tab.name"
        class="sidebar-item" 
        :class="{ active: activeTab === tab.name }"
        @click="activeTab = tab.name"
        :title="tab.title"
      >
        <el-icon :size="20">
          <component :is="tab.icon" />
        </el-icon>
        <span class="sidebar-text">{{ tab.title }}</span>
      </div>
      
      <!-- 固定的大纲 Tab -->
      <div 
        class="sidebar-item" 
        :class="{ active: activeTab === 'tree' }"
        @click="activeTab = 'tree'"
        title="组件大纲"
      >
        <el-icon :size="20"><Operation /></el-icon>
        <span class="sidebar-text">大纲</span>
      </div>
    </div>

    <!-- 右侧内容区域 -->
    <div class="component-library-container">
      <div class="panel-header">
        <h3>{{ panelTitle }}</h3>
        <div class="search-container">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索..."
            :prefix-icon="Search"
            clearable
            size="small"
          />
        </div>
      </div>
      <div class="panel-content">
        <!-- 组件列表视图 -->
        <template v-if="activeTab !== 'tree'">
          <el-collapse v-model="activeCollapseNames" v-if="Object.keys(filteredGroups).length > 0">
            <el-collapse-item 
              v-for="(group, groupName) in filteredGroups" 
              :key="groupName" 
              :title="groupName" 
              :name="groupName"
            >
              <div class="component-list">
                <div 
                  v-for="element in group" 
                  :key="element.canvasComponent" 
                  class="component-item" 
                  draggable="true"
                  @dragstart="handleDragStart(element, $event)"
                  :title="`${element.emTitle} (${element.libraryName})`"
                >
                  <div class="component-info">
                    <div class="component-title">{{ element.emTitle }}</div>
                    <div class="component-vue">{{ element.libraryName }}</div>
                  </div>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
          <div v-else class="empty-result">
            无搜索结果
          </div>
        </template>

        <!-- 组件树视图 -->
        <template v-else>
          <div class="component-tree">
            <el-tree
                ref="treeRef"
              v-if="treeData && treeData.length > 0"
              :data="treeData"
              :props="{ children: 'children', label: 'emTitle' }"
              node-key="id"
              default-expand-all
              highlight-current
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              @node-click="handleNodeClick"
            >
              <template #default="{ node, data }">
                <span class="custom-tree-node" :class="{ 'is-selected': selectedComponent?.id === data.id }">
                  <span class="tree-label">{{ data.emTitle || data.componentName }}</span>
                  <span class="tree-id">{{ data.emKey }}</span>
                </span>
              </template>
            </el-tree>
            <div v-else class="empty-tree">
              暂无组件
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { usePageDesigner } from "./composables/usePageDesigner";
import _ from "lodash";
import { Operation, Search } from '@element-plus/icons-vue';
import { useDesignDragDrop } from "./composables/useDesignDragDrop";
import { useComponentClone } from "./composables/useComponentClone";
import { useDragGhost } from "./composables/useDragGhost";

const props = defineProps({
  sidebarConfig: {
    type: Array,
    default: () => []
  },
  componentKeyMap: {
    type: Object,
    default: () => { }
  },
  componentAttributeConfig: {
    type: Object,
    default: () => ({})
  }
});

// 注入全局状态
const { pageJsonConfig, selectedComponent, componentAttributeConfig } = usePageDesigner();

const { startDrag } = useDesignDragDrop();
const { cloneComponent } = useComponentClone();
const { createGhostElement, setDragGhost } = useDragGhost();

// 搜索关键词
const searchKeyword = ref('');
const treeRef = ref(null);

// 当前激活的 Tab
const activeTab = ref('tree'); // 默认值

// 折叠面板激活的项
const activeCollapseNames = ref([]);

// 监听搜索词变化
watch(searchKeyword, (val) => {
  if (activeTab.value === 'tree') {
    treeRef.value?.filter(val);
  }
});

// 初始化 activeTab
watch(() => props.sidebarConfig, (newVal) => {
  if (newVal && newVal.length > 0) {
    activeTab.value = newVal[0].name;
  } else {
    activeTab.value = 'tree';
  }
}, { immediate: true });

// 切换 tab 时清空搜索
watch(activeTab, () => {
  searchKeyword.value = '';
});

// 当前选中的 Tab 配置
const currentTabConfig = computed(() => {
  return props.sidebarConfig.find(tab => tab.name === activeTab.value);
});

// 根据 activeTab 计算当前显示的组件分组
const currentGroups = computed(() => {
  if (activeTab.value === 'tree') {
    return {};
  }
  return currentTabConfig.value?.data || {};
});

// 过滤后的分组
const filteredGroups = computed(() => {
  const groups = currentGroups.value;
  if (!searchKeyword.value) return groups;
  
  const keyword = searchKeyword.value.toLowerCase();
  const result = {};
  
  Object.keys(groups).forEach(groupName => {
    const components = groups[groupName];
    // 过滤逻辑：匹配组件名或库名
    const filteredComponents = components.filter(c => 
      (c.emTitle && c.emTitle.toLowerCase().includes(keyword)) || 
      (c.libraryName && c.libraryName.toLowerCase().includes(keyword))
    );
    
    // 如果分组内有匹配的组件，则显示该分组及匹配的组件
    if (filteredComponents.length > 0) {
      result[groupName] = filteredComponents;
    }
  });
  
  return result;
});

// 监听分组变化，自动展开所有
watch(filteredGroups, (newGroups) => {
  activeCollapseNames.value = Object.keys(newGroups);
}, { immediate: true });

// 树节点过滤
const filterNode = (value, data) => {
  if (!value) return true;
  const keyword = value.toLowerCase();
  return (data.emTitle && data.emTitle.toLowerCase().includes(keyword)) ||
         (data.componentName && data.componentName.toLowerCase().includes(keyword)) ||
         (data.emKey && data.emKey.toLowerCase().includes(keyword));
};

/**
 * 将页面配置数据转换为 el-tree 可用的树形结构
 * 主要处理 slots 中的子组件，将其合并到 children 属性中
 */
const transformToTreeData = (nodes) => {
  if (!nodes || !Array.isArray(nodes)) return [];
  
  return nodes.map(node => {
    // 浅拷贝节点数据，避免修改原始对象
    const treeNode = { ...node };
    // 保存原始对象的引用，用于选中时回传
    treeNode._original = node;
    
    // 收集所有 slot 中的子组件
    let allChildren = [];
    
    // 处理 slots (支持数组或对象结构)
    if (node.slots) {
      const slotsValues = Array.isArray(node.slots) ? node.slots : Object.values(node.slots);
      slotsValues.forEach(slot => {
        if (slot && slot.children && slot.children.length > 0) {
          allChildren = allChildren.concat(slot.children);
        }
      });
    }
    
    // 如果有子组件，递归转换
    if (allChildren.length > 0) {
      treeNode.children = transformToTreeData(allChildren);
    } else {
      treeNode.children = [];
    }
    
    return treeNode;
  });
};

// 计算树形数据
const treeData = computed(() => {
  if (!pageJsonConfig.value || !pageJsonConfig.value.template) return [];
  return transformToTreeData(pageJsonConfig.value.template);
});

// 处理树节点点击
const handleNodeClick = (data) => {
  // 优先使用原始对象引用，如果不存在则退回 data 本身
  selectedComponent.value = data._original || data;
};

// 面板标题
const panelTitle = computed(() => {
  if (activeTab.value === 'tree') {
    return '组件大纲';
  }
  return currentTabConfig.value?.title || '组件库';
});



/**
 * 处理拖拽开始事件，并创建一个精美的拖拽镜像元素
 * @param {Object} component 拖拽的组件配置
 * @param {DragEvent} event 拖拽事件对象
 */
const handleDragStart = (component, event) => {
  // 1. 克隆组件以生成 ID 和键
  const newItem = cloneComponent(component, {
    keyMap: props.componentKeyMap,
    attributeConfig: componentAttributeConfig ? componentAttributeConfig.value : {}
  });
  
  // 2. 设置拖拽数据
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData('text/plain', JSON.stringify(newItem)); // 降级处理
  
  // 3. 创建并设置自定义拖拽镜像 (Ghost Element)
  const ghostEl = createGhostElement(newItem.emTitle);
  setDragGhost(ghostEl, event);

  // 4. 启动设计器拖拽流程
  startDrag(newItem, 'new');
};

</script>

<style scoped lang="less">
.component-library-wrapper {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.library-sidebar {
  width: 50px;
  background-color: #f5f7fa;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 10px;
  flex-shrink: 0;
}

.sidebar-item {
  width: 40px;
  height: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  cursor: pointer;
  color: #606266;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    color: #409eff;
    background-color: #ecf5ff;
  }
  
  &.active {
    color: #409eff;
    background-color: #ecf5ff;
    position: relative;
    
    &::after {
      content: '';
      position: absolute;
      left: -5px;
      top: 10px;
      bottom: 10px;
      width: 3px;
      background-color: #409eff;
      border-radius: 0 3px 3px 0;
    }
  }

  .sidebar-text {
    font-size: 10px;
    margin-top: 4px;
    transform: scale(0.9);
  }
}

.component-library-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #fff;
  min-width: 0; // 防止 flex 子元素溢出
}

.panel-header {
  height: 48px;
  padding: 0 12px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  flex-shrink: 0;

  h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    white-space: nowrap;
    margin-right: 12px;
  }
}

.search-container {
  flex: 1;
  max-width: 160px;
}

.empty-result {
  color: #909399;
  font-size: 13px;
  text-align: center;
  margin-top: 40px;
}

.panel-content {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  overflow-x: hidden;
}

/* 覆盖 el-collapse 的默认样式以适应侧边栏 */
:deep(.el-collapse) {
  border-top: none;
  border-bottom: none;
}

:deep(.el-collapse-item__header) {
  font-size: 13px;
  font-weight: bold;
  color: #909399;
  height: 40px;
  line-height: 40px;
  border-bottom-color: #ebeef5;
}

:deep(.el-collapse-item__content) {
  padding-bottom: 10px;
}

.component-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.component-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  cursor: grab;
  transition: all 0.2s ease-in-out;
  background-color: #f9fafe;

  &:hover {
    border-color: #409eff;
    background-color: #ecf5ff;
    transform: translateX(4px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    .component-title {
      color: #409eff;
    }
  }

  &:active {
    cursor: grabbing;
  }
}

.component-info {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  overflow: hidden;
}

.component-title {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 0;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
  flex-shrink: 0;
}

.component-vue {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-left: 8px;
  min-width: 0;
  flex-shrink: 1;
  text-align: right;
}

/* 树结构样式 */
.component-tree {
  :deep(.el-tree-node__content) {
    height: 32px;
  }
}

.custom-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-size: 13px;
  padding-right: 8px;
  
  &.is-selected {
    color: #409eff;
    font-weight: bold;
  }
}

.tree-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-id {
  font-size: 11px;
  color: #c0c4cc;
  margin-left: 8px;
}

.empty-tree {
  color: #909399;
  font-size: 13px;
  text-align: center;
  margin-top: 40px;
}
</style>
