<template>
  <div class="code-editor" :style="{ height: height, width: width }">
    <div ref="editorRef" class="editor-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { EditorView, basicSetup } from 'codemirror'
import { EditorState } from '@codemirror/state'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { vue } from '@codemirror/lang-vue'
import { oneDark } from '@codemirror/theme-one-dark'

// 导入 Prettier 和相关解析器
import prettier from 'prettier/standalone';
import parserBabel from 'prettier/plugins/babel';
import parserHtml from 'prettier/plugins/html';
import { formatVueCode } from './vueCodeFormatter';

/**
 * 格式化代码的内部实现函数
 * @param {string} code 待格式化的代码字符串
 * @param {string} language 代码语言类型
 * @returns {Promise<string>} 格式化后的代码
 */
const formatCodeFn = async (code, language) => {
  try {
    // 针对 Vue 文件使用自定义格式化
    if (language === 'vue') {
      return await formatVueCode(code);
    }

    // 其他语言使用 Prettier
    let options = {
      semi: true,
      trailingComma: 'es5',
      singleQuote: true,
      printWidth: 120,
      tabWidth: 2,
      bracketSpacing: true,
      arrowParens: 'avoid',
      endOfLine: 'lf',
      proseWrap: 'preserve',
      htmlWhitespaceSensitivity: 'ignore',
      bracketSameLine: false,
    };

    switch (language) {
      case 'html':
        options.parser = 'html';
        options.singleAttributePerLine = false;
        return await prettier.format(code, {
          ...options,
          plugins: [parserHtml],
        });
      case 'javascript':
      default:
        options.parser = 'babel';
        return await prettier.format(code, {
          ...options,
          plugins: [parserBabel],
        });
    }
  } catch (error) {
    console.error('代码格式化失败:', error);
    return code;
  }
};

/**
 * 格式化编辑器中的代码并更新内容
 */
const formatCode = async () => {
  try {
    const formattedCode = await formatCodeFn(props.modelValue, props.language);
    updateContent(formattedCode);
    emit('update:modelValue', formattedCode);
  } catch (error) {
    console.error('代码格式化失败:', error);
  }
}

// 定义属性
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    default: 'javascript', // 支持 javascript, html, vue
    validator(value) {
      return ['javascript', 'html', 'vue'].includes(value)
    }
  },
  height: {
    type: String,
    default: '300px'
  },
  width: {
    type: String,
    default: '100%'
  },
  theme: {
    type: String,
    default: 'light' // 支持 light, dark
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

// 定义事件
const emit = defineEmits(['update:modelValue'])

// 响应式数据
const editorRef = ref(null)
let editorView = null

// 语言扩展映射
const languageExtensions = {
  javascript: javascript(),
  html: html(),
  vue: vue()
}

/**
 * 获取 CodeMirror 主题扩展
 * @returns {Array|Object} 主题扩展对象或空数组
 */
const getTheme = () => {
  return props.theme === 'dark' ? oneDark : []
}

/**
 * 初始化 CodeMirror 编辑器实例
 */
const initEditor = () => {
  if (!editorRef.value) return

  const extensions = [
    basicSetup,
    getTheme(),
    languageExtensions[props.language] || javascript(),
  ]

  if (props.readonly) {
    extensions.push(EditorView.editable.of(false))
  }

  editorView = new EditorView({
    state: EditorState.create({
      doc: props.modelValue,
      extensions
    }),
    parent: editorRef.value,
    dispatch: (tr) => {
      editorView.update([tr])
      if (tr.docChanged) {
        const value = tr.state.doc.toString()
        emit('update:modelValue', value)
      }
    }
  })
}

/**
 * 手动更新编辑器显示的文档内容
 * @param {string} newValue 新的文档内容
 */
const updateContent = (newValue) => {
  if (editorView && newValue !== editorView.state.doc.toString()) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: editorView.state.doc.length,
        insert: newValue
      }
    })
  }
}

// 监听 modelValue 变化
watch(() => props.modelValue, (newValue) => {
  updateContent(newValue)
})

// 监听语言变化
watch(() => props.language, () => {
  if (editorView) {
    editorView.destroy()
    nextTick(() => {
      initEditor()
    })
  }
})

// 监听主题变化
watch(() => props.theme, () => {
  if (editorView) {
    editorView.destroy()
    nextTick(() => {
      initEditor()
    })
  }
})

// 组件挂载时初始化编辑器
onMounted(() => {
  initEditor()
})

// 组件卸载时销毁编辑器
onUnmounted(() => {
  if (editorView) {
    editorView.destroy()
  }
})

// 暴露方法给父组件
defineExpose({
  formatCode
})
</script>

<style scoped>
.code-editor {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.editor-container {
  height: 100%;
  width: 100%;
}

:deep(.cm-editor) {
  height: 100%;
}

:deep(.cm-scroller) {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}
</style>
