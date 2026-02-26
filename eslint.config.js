import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'docs/**',
      'playground/**',
      '**/*.json',
      '**/*.njk',
      'packages/docs/.vitepress/dist/**',
      'packages/docs/.vitepress/cache/**'
    ]
  },
  ...pluginVue.configs['flat/recommended'],
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node
      }
    }
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      // 设计器场景下，直接修改 props 中的对象是合理的设计模式
      // 因为 selectedComponent 是响应式引用，修改其属性是设计器的核心功能
      'vue/no-mutating-props': 'off',
      // 允许单行 HTML 元素内容不换行
      'vue/singleline-html-element-content-newline': 'off',
      // 允许更灵活的属性换行
      'vue/max-attributes-per-line': 'off',
      // 允许首属性换行更灵活
      'vue/first-attribute-linebreak': 'off',
      // 允许 HTML 闭合括号不换行
      'vue/html-closing-bracket-newline': 'off',
      // 允许属性顺序更灵活
      'vue/attributes-order': 'warn'
    }
  }
]
