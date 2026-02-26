import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "Em Vue Page Designer",
  description: "基于 Vue 3 的可视化页面设计器",
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide' },
      { text: 'API', link: '/api' },
      { text: '配置', link: '/props/pageJsonConfig' }
    ],
    sidebar: [
      {
        text: '开始',
        items: [
          { text: '项目介绍', link: '/index' },
          { text: '快速开始', link: '/guide' },
          { text: 'API 文档', link: '/api' },
          { text: '组件文档', link: '/components' }
        ]
      },
      {
        text: '核心配置',
        items: [
          { text: '页面数据 (pageJsonConfig)', link: '/props/pageJsonConfig' },
          { text: '侧边栏配置 (sidebarConfig)', link: '/props/sidebarConfig' },
          { text: '属性面板 (componentAttributeConfig)', link: '/props/componentAttributeConfig' }
        ]
      },
      {
        text: '进阶配置',
        items: [
          { text: '画布组件 (canvasComponentMap)', link: '/props/canvasComponentMap' },
          { text: '属性组件 (propertyPanelComponentMap)', link: '/props/propertyPanelComponentMap' },
          { text: '预览组件 (previewComponentMap)', link: '/props/previewComponentMap' },
          { text: '代码模板 (codegenTemplates)', link: '/props/codegenTemplates' },
          { text: '通用样式 (commonStyleOptions)', link: '/props/commonStyleOptions' }
        ]
      }
    ]
  }
})
