# em-vue-page-designer

A visual page designer based on Vue 3, supporting drag-and-drop page building and generating standard Vue single-file component code.

## Features

- 🎯 **Component Library Unbound** - Supports generating standard Vue single files based on any open-source component library, completely removing component library dependency restrictions
- 🤖 **AI-Friendly Design** - The generated code format is identical to hand-written code, which can be directly recognized and modified by various AI programming tools
- 📚 **Zero Learning Cost** - No need to master additional syntax rules, just understand the basic integration methods to get started
- 🌟 **Wide Application Scenarios** - Suitable for product design, form design, basic Vue component development, and various other scenarios

## Environment Requirements

- Node.js >= 18.0.0
- Vue >= 3.4.0
- Element Plus >= 2.9.0

## Get Source Code and Run Locally

1. Pull the repository source code (e.g., via Git).
2. Install dependencies in the repository root directory:

```bash
npm install
```

3. Run the example Playground:

```bash
npm run play
```

4. Start the documentation site (optional):

```bash
npm run docs:dev
```

## Simple Example

```vue
<template>
  <div class="designer-container">
    <EmPageDesigner 
      :pageJsonConfig="pageJsonConfig" 
      :sidebarConfig="sidebarConfig"
      :componentAttributeConfig="componentAttributeConfig" 
      :canvasComponentMap="canvasComponentMap" 
      :propertyPanelComponentMap="propertyPanelComponentMap"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { EmPageDesigner } from 'em-vue-page-designer'
const pageJsonConfig = ref({ template: [], script: {}, style: {} })
const sidebarConfig = ref([])
const componentAttributeConfig = ref({})
const canvasComponentMap = {}
const propertyPanelComponentMap = {}
</script>

```

## Interface Preview

![Designer Interface](packages/docs/img/image.png)

## Contribution Guide

1. Fork the repository
2. Create Feat_xxx branch
3. Commit your code
4. Create Pull Request

## Other Language Versions

- [中文](README.md)


