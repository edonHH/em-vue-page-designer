// vueCodeFormatter.js
import prettier from 'prettier/standalone';
import parserBabel from 'prettier/plugins/babel';
import parserHtml from 'prettier/plugins/html';
import parserEstree from 'prettier/plugins/estree'; // 明确导入 estree 插件
import { parse } from '@vue/compiler-sfc';

/**
 * 格式化Vue代码字符串
 * @param {string} code - 要格式化的Vue代码
 * @param {Object} options - 格式化选项
 * @returns {string} 格式化后的代码
 */
export async function formatVueCode(code, options = {}) {
  const defaultOptions = {
    semi: true,
    singleQuote: true,
    tabWidth: 2,
    useTabs: false,
    printWidth: 120,
    trailingComma: 'es5', // 修正为正确的值
    bracketSpacing: true,
    arrowParens: 'avoid',
    vueIndentScriptAndStyle: true,
    ...options
  };

  try {
    // 解析Vue SFC组件
    const { descriptor } = parse(code);
    
    let formattedCode = '';
    
    // 处理template部分
    if (descriptor.template) {
      const templateContent = descriptor.template.content;
      const formattedTemplate = await prettier.format(templateContent, {
        ...defaultOptions,
        parser: 'html',
        plugins: [parserHtml],
      });
      // 使用字符串拼接避免Vue解析器混淆
      formattedCode += '<template>' + '\n' + formattedTemplate.trim() + '\n' + '</template>' + '\n\n';
    }
    
    // 处理script部分
    if (descriptor.script) {
      const scriptContent = descriptor.script.content;
      // 使用Babel解析器格式化JavaScript代码
      const formattedScript = await prettier.format(scriptContent, {
        ...defaultOptions,
        parser: 'babel',
        plugins: [parserBabel, parserEstree], // 添加 estree 插件
      });
      // 构建script标签
      let scriptTag = '<script';
      if (descriptor.script.lang) {
        scriptTag += ' lang="' + descriptor.script.lang + '"';
      }
      scriptTag += '>';
      formattedCode += scriptTag + '\n' + formattedScript.trim() + '\n' + '</script>' + '\n\n';
    }
    
    // 处理script setup部分
    if (descriptor.scriptSetup) {
      const scriptSetupContent = descriptor.scriptSetup.content;
      // 使用Babel解析器格式化JavaScript代码
      const formattedScript = await prettier.format(scriptSetupContent, {
        ...defaultOptions,
        parser: 'babel',
        plugins: [parserBabel, parserEstree], // 添加 estree 插件
      });
      // 构建script setup标签
      let scriptSetupTag = '<script setup';
      if (descriptor.scriptSetup.lang) {
        scriptSetupTag += ' lang="' + descriptor.scriptSetup.lang + '"';
      }
      scriptSetupTag += '>';
      formattedCode += scriptSetupTag + '\n' + formattedScript.trim() + '\n' + '</script>' + '\n\n';
    }
    
    // 处理style部分
    if (descriptor.styles && descriptor.styles.length > 0) {
      for (let i = 0; i < descriptor.styles.length; i++) {
        const style = descriptor.styles[i];
        const styleContent = style.content;
        // 使用html解析器直接格式化CSS，避免缺少CSS插件导致的错误
        const formattedStyle = await prettier.format(styleContent, {
          ...defaultOptions,
          parser: 'html',
          plugins: [parserHtml],
        });
        
        // 构建style标签
        let styleTag = '<style';
        if (style.lang) {
          styleTag += ' lang="' + style.lang + '"';
        }
        if (style.scoped) {
          styleTag += ' scoped';
        }
        if (style.module) {
          styleTag += ' module="' + style.module + '"';
        }
        styleTag += '>';
        
        formattedCode += styleTag + '\n' + formattedStyle.trim() + '\n' + '</style>';
        if (i < descriptor.styles.length - 1) {
          formattedCode += '\n\n';
        }
      }
    }
    
    return formattedCode.trim();
  } catch (error) {
    console.error('Vue代码格式化失败:', error);
    // 如果解析失败，尝试直接格式化整个代码（不使用vue插件）
    try {
      return await prettier.format(code, {
        ...defaultOptions,
        parser: 'html',  // 使用html解析器作为回退
        plugins: [parserHtml],
      });
    } catch (fallbackError) {
      console.error('回退格式化也失败:', fallbackError);
      return code;
    }
  }
}

export default {
  formatVueCode
};