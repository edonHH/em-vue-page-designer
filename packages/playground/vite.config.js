import { defineConfig, searchForWorkspaceRoot } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      'em-vue-page-designer': path.resolve(__dirname, '../core/src/index.js'),
      '@em-designer/element-plus-adapter': path.resolve(__dirname, '../element-plus-adapter/src/index.js')
    }
  },
  server: {
    port: 5180,
    fs: {
      allow: [
        // search up for workspace root
        searchForWorkspaceRoot(process.cwd()),
      ],
    },
  }
})
