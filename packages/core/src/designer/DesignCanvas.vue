<template>
  <div class="design-canvas-container">
    <div class="panel-header">
      <div class="header-left">
        <h3>设计区域</h3>
      </div>
      <div class="header-center">
        <el-radio-group v-model="currentView" size="small" @change="handleViewChange">
          <el-radio-button label="design">设计</el-radio-button>
          <el-radio-button label="json">JSON</el-radio-button>
          <el-radio-button label="code">代码</el-radio-button>
          <el-radio-button label="preview">预览</el-radio-button>
        </el-radio-group>
      </div>
      <div class="header-actions">
        <el-button type="primary" link @click="handleValidate">校验设计</el-button>
      </div>
    </div>
    <div class="panel-content">
      <div v-show="currentView === 'design'" class="canvas-base">
        <!-- 
          DesignOverlay: 负责处理选中高亮、拖拽手柄、删除按钮等视觉覆盖层
          它位于所有组件之上，通过绝对定位跟随选中组件
        -->
        <DesignOverlay />
        
        <!-- 
          DesignCanvasItems: 递归渲染页面组件树
          作为根容器，负责接收拖拽放置事件
        -->
        <DesignCanvasItems :pageJsonConfig="pageJsonConfig.template || []" />
      </div>

      <div v-if="currentView === 'json'" class="view-container">
        <div class="view-toolbar">
          <el-button @click="handleCopyJson">复制JSON</el-button>
        </div>
        <div class="view-content">
          <CodeEditor v-model="jsonData" language="json" height="100%" :readonly="true" />
        </div>
      </div>

      <div v-if="currentView === 'code'" class="view-container">
        <div class="view-toolbar">
          <el-button @click="handleFormatCode">格式化代码</el-button>
          <el-button @click="handleCopyCode">复制代码</el-button>
        </div>
        <div class="view-content">
          <CodeEditor ref="codeEditorRef" v-model="generatedCode" language="vue" height="100%" />
        </div>
      </div>

      <div v-if="currentView === 'preview'" class="view-container preview-container">
        <ErrorBoundary>
          <Suspense>
            <component :is="previewAsyncComponent" />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, defineAsyncComponent, provide } from "vue";
import { usePageDesigner } from './composables/usePageDesigner';
import { createMockSplitterContext, provideMockSplitterContextSync } from './composables/useSplitterContext';
import * as Vue from "vue";
import { ElMessage } from "element-plus";
import Schema from 'async-validator';
import CodeEditor from "../components/common/CodeEditor.vue";
import ErrorBoundary from "../components/common/ErrorBoundary.vue";
import DesignCanvasItems from "./DesignCanvasItems.vue";
import DesignOverlay from "./DesignOverlay.vue";
import { generateVueCode } from "./codegen/vueTemplateGenerator";
import { loadModule } from "vue3-sfc-loader";
import { formatVueCode } from "../components/common/vueCodeFormatter";

// 阻断外部 el-splitter 的 Context 传递，防止画布内的 el-splitter-panel 意外注册到设计器的布局中
// 使用 Element Plus 的 splitterRootContextKey 确保 el-splitter-panel 能正确识别
import { splitterRootContextKey } from 'element-plus/es/components/splitter/src/type.mjs';
provideMockSplitterContextSync(splitterRootContextKey);

// Props 定义：已移除，改用 usePageDesigner
const props = defineProps({});

// 注入全局状态
const {
  selectedComponent,
  pageJsonConfig,
  validationErrors,
  codegenTemplates,
  componentAttributeConfig,
  previewComponentMap
} = usePageDesigner();

// 状态变量定义
const currentView = ref('design');
const jsonData = ref("");
const generatedCode = ref("");
const codeEditorRef = ref(null);
const previewAsyncComponent = ref(null);



/**
 * 递归查找组件
 */
const findComponentById = (items, id) => {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const res = findComponentById(item.children, id);
      if (res) return res;
    }
    if (item.slots) {
      for (const slot of item.slots) {
        if (slot.children) {
          const res = findComponentById(slot.children, id);
          if (res) return res;
        }
      }
    }
  }
  return null;
};

/**
 * 校验设计
 */
const handleValidate = async () => {
  if (!validationErrors) return;
  validationErrors.value = {};
  
  const errorsMap = {};
  let firstErrorId = null;

  // 递归校验函数
  const validateNode = async (nodes) => {
    if (!Array.isArray(nodes)) return;
    
    for (const node of nodes) {
      // 1. 校验当前组件
      const componentType = node.panelComponent; 
      const config = componentAttributeConfig.value ? componentAttributeConfig.value[componentType] : null;
      
      if (config) {
        const descriptor = {};
        const source = {};
        let hasRules = false;

        // 1.1 校验普通属性 attributes
        if (config.attributes) {
            for (const [attrName, attrConfig] of Object.entries(config.attributes)) {
               // 只校验存在于组件属性列表中的属性
               if (node.attributes && Object.prototype.hasOwnProperty.call(node.attributes, attrName)) {
                 if (attrConfig.rules && Array.isArray(attrConfig.rules) && attrConfig.rules.length > 0) {
                   descriptor[`attributes.${attrName}`] = attrConfig.rules;
                   source[`attributes.${attrName}`] = node.attributes[attrName];
                   hasRules = true;
                 }
               }
            }
        }

        // 1.2 校验 important 属性
        if (config.important) {
           for (const [key, conf] of Object.entries(config.important)) {
              if (conf.rules && Array.isArray(conf.rules) && conf.rules.length > 0) {
                  const fieldKey = `important.${key}`;
                  descriptor[fieldKey] = conf.rules;
                  // 确保 source 中能取到值
                  source[fieldKey] = node.important ? node.important[key] : undefined;
                  // 对于空字符串的情况，确保它是 undefined 或空串，以便 async-validator 能正确校验 required
                  if (source[fieldKey] === '') source[fieldKey] = undefined;
                  hasRules = true;
              }
           }
        }

        // 执行校验
        if (hasRules) {
          const validator = new Schema(descriptor);
          try {
             await validator.validate(source);
          } catch ({ errors }) {
             if (!errorsMap[node.id]) errorsMap[node.id] = {};
             errors.forEach(err => {
               errorsMap[node.id][err.field] = err.message;
             });
             if (!firstErrorId) firstErrorId = node.id;
          }
        }
      }

      // 2. 递归校验子组件
      if (node.children) {
        await validateNode(node.children);
      }
      
      // 3. 递归校验插槽
      if (node.slots) {
         for (const slot of node.slots) {
            if (slot.children) {
               await validateNode(slot.children);
            }
         }
      }
    }
  };

  // 开始校验
  await validateNode(pageJsonConfig.value.template);

  // 更新错误状态
  validationErrors.value = errorsMap;

  // 处理结果
  if (firstErrorId) {
    // 自动选中第一个错误组件
    const errorComp = findComponentById(pageJsonConfig.value.template, firstErrorId);
    
    // 构建详细错误信息
    let errorMsg = '校验未通过';
    if (errorComp) {
        const componentType = errorComp.panelComponent;
        const errorFields = errorsMap[firstErrorId];
        const firstFieldKey = Object.keys(errorFields)[0];
        const firstFieldMsg = errorFields[firstFieldKey];
        
        // 尝试获取属性的中文名称
        let fieldTitle = firstFieldKey;
        // 如果是 attributes. 开头的，去掉前缀
        let rawFieldKey = firstFieldKey;
        let isImportant = false;
        if (firstFieldKey.startsWith('attributes.')) {
           rawFieldKey = firstFieldKey.replace('attributes.', '');
        } else if (firstFieldKey.startsWith('important.')) {
           rawFieldKey = firstFieldKey.replace('important.', '');
           isImportant = true;
        }

        const config = componentAttributeConfig.value ? componentAttributeConfig.value[componentType] : null;
        if (config) {
            if (isImportant && config.important && config.important[rawFieldKey]) {
                fieldTitle = config.important[rawFieldKey].title || rawFieldKey;
            } else if (config.attributes && config.attributes[rawFieldKey]) {
                fieldTitle = config.attributes[rawFieldKey].title || rawFieldKey;
            }
        }
        
        // 组件标识，优先使用 emTitle，其次 emKey，最后 id
        const compName = errorComp.emTitle || errorComp.emKey || errorComp.id;
        
        errorMsg = `组件 [${compName}] 的 "${fieldTitle}" 属性校验失败: ${firstFieldMsg}`;
    }

    ElMessage.warning(errorMsg);

    if (errorComp && selectedComponent) {
      selectedComponent.value = errorComp;
    }
  } else {
    ElMessage.success('校验通过');
  }
};

/**
 * 视图切换处理
 */
const handleViewChange = (val) => {
  if (val === 'json') handleViewJson();
  if (val === 'code') handleViewCode();
  if (val === 'preview') handlePreview();
};

const handleViewJson = () => {
  try {
    jsonData.value = JSON.stringify(pageJsonConfig.value, null, 2);
  } catch (error) {
    ElMessage.error("JSON序列化失败");
  }
};

/**
 * 生成并查看 Vue 代码
 */
const handleViewCode = async () => {
  try {
    const code = generateVueCode({
      pageJsonConfig: pageJsonConfig.value,
      templates: codegenTemplates && codegenTemplates.value ? codegenTemplates.value : codegenTemplates,
    });
    // 自动格式化代码
    const formattedCode = await formatVueCode(code);
    generatedCode.value = formattedCode;
    ElMessage.success("代码生成成功");
  } catch (error) {
    console.error(error);
    ElMessage.error("生成代码失败");
  }
};

/**
 * 在线预览：校验通过后生成代码并动态编译渲染预览组件
 */
const handlePreview = async () => {
  try {
    if (validationErrors) validationErrors.value = {};

    // 1. 生成代码
    const code = generateVueCode({
      pageJsonConfig: pageJsonConfig.value,
      templates: codegenTemplates && codegenTemplates.value ? codegenTemplates.value : codegenTemplates,
    });
    // 2. 使用 vue3-sfc-loader 动态加载组件
    const filename = "PreviewComponent.vue";
    const options = {
      moduleCache: { vue: Vue },
      getFile: async (url) => {
        if (url === filename) return code;
        
        const res = await fetch(url);
        return await res.text();
      },
      addStyle: (style) => {
        const s = document.createElement("style");
        s.textContent = style;
        document.head.appendChild(s);
      },
    };
    previewAsyncComponent.value = defineAsyncComponent(async () => {
       const res = await loadModule(filename, options);
       // 如果使用 import 方式，就不需要手动注入 components 了
       // 但为了兼容没有 sourceMap 的情况，还是保留注入逻辑，但要避免冲突
       if (previewComponentMap && previewComponentMap.value) {
         res.components = {
           ...res.components,
           ...previewComponentMap.value
         };
       }
       return res;
     });
    ElMessage.success("预览组件已生成");
  } catch (error) {
    ElMessage.error("在线预览生成失败");
  }
};

/**
 * 复制文本到剪贴板（兼容处理）
 * @param {string} text 要复制的文本
 */
const copyToClipboard = async (text) => {
  if (!text) return;
  
  try {
    // 优先尝试 navigator.clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    throw new Error('clipboard API not available');
  } catch (err) {
    // 降级方案：使用 textarea + document.execCommand
    const textArea = document.createElement("textarea");
    textArea.value = text;
    
    // 确保 textarea 不可见但存在于文档中
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (!successful) {
        throw new Error('execCommand copy failed');
      }
    } finally {
      document.body.removeChild(textArea);
    }
  }
};

/**
 * 复制 JSON 数据到剪贴板
 */
const handleCopyJson = async () => {
  try {
    await copyToClipboard(jsonData.value);
    ElMessage.success("JSON已复制到剪贴板");
  } catch (error) {
    console.error(error);
    ElMessage.error("复制JSON失败");
  }
};

/**
 * 触发代码编辑器的格式化功能
 */
const handleFormatCode = () => {
  if (codeEditorRef.value) {
    codeEditorRef.value.formatCode();
  }
};

/**
 * 复制生成的 Vue 代码到剪贴板
 */
const handleCopyCode = async () => {
  try {
    await copyToClipboard(generatedCode.value);
    ElMessage.success("代码已复制到剪贴板");
  } catch (error) {
    console.error(error);
    ElMessage.error("复制代码失败");
  }
};
</script>
<style scoped lang="less">
.design-canvas-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f5f7fa;
}

.panel-header {
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;

  .header-left {
    display: flex;
    align-items: center;
    
    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: #303133;
    }
  }
  
  .header-center {
    flex: 1;
    display: flex;
    justify-content: center;
  }
}

.header-actions {
  /* margin-left: auto; */ /* 不再需要 auto，因为 center 占据了中间 */
  
  .el-button {
    margin-left: 12px;
    font-weight: normal;
  }
}

.panel-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f5f7fa;
  flex-direction: column; /* 改为 column 以便 view-container 撑满 */
  position: relative; 
}

.canvas-base {
  width: 100%;
  min-height: 100%;
  background-color: #fff;
  border-radius: 2px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.05);
  padding: 20px;
  box-sizing: border-box;
  transition: all 0.3s;
  position: relative; 
}

.view-container {
  width: 100%;
  height: 100%;
  background-color: #fff;
  border-radius: 2px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.05);
  padding: 10px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.view-toolbar {
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  margin-bottom: 10px;
  display: flex;
  gap: 10px;
}

.view-content {
  flex: 1;
  overflow: hidden; /* 防止内容溢出 */
}

.preview-container {
  padding: 0;
  overflow: auto;
}
</style>