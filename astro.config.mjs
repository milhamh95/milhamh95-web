// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { visit } from 'unist-util-visit';
import { render } from 'pele';

import react from '@astrojs/react';
import { featuredEditor } from './src/dev/featured-editor.mjs';

// Renders ```mermaid fences to inline SVG at build time, before Shiki sees
// them. Pele parses Mermaid syntax and runs without a DOM, so the diagram
// ships as static markup and readers download no diagram JavaScript. Colors
// come from --pele-* CSS variables (see global.css), so a theme switch needs
// no re-render. A broken diagram falls back to its source as a code block
// instead of failing the build.
function remarkMermaid() {
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return (tree, file) => {
    visit(tree, 'code', (node) => {
      if (node.lang !== 'mermaid') return;
      try {
        const { svg } = render(node.value);
        node.type = 'html';
        node.value = `<div class="mermaid-diagram">${svg}</div>`;
      } catch (error) {
        console.warn(`[mermaid] ${file?.path ?? 'unknown file'}: ${error.message}`);
        node.type = 'html';
        node.value = `<pre class="mermaid">${escape(node.value)}</pre>`;
      }
    });
  };
}

// Reads the fence's meta string (```ts title="src/utils/sheets.ts") and stamps
// it onto the rendered <pre> as data-title, so CSS can render a filename header
// bar. Astro already exposes the language as data-language on its own.
function transformerCodeTitle() {
  return {
    name: 'code-title',
    pre(node) {
      const raw = this.options.meta?.__raw;
      const title = raw?.match(/title=["']([^"']+)["']/)?.[1];
      if (title) node.properties['data-title'] = title;
    }
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://milhamh.com',
  trailingSlash: 'never',

  vite: {
    plugins: [tailwindcss(), featuredEditor()]
  },

  integrations: [mdx(), sitemap(), react()],

  markdown: {
    // MDX inherits this processor, so plugins are listed once for .md and .mdx.
    processor: unified({ remarkPlugins: [remarkMermaid] }),
    // Code blocks always use Catppuccin Mocha, in both light and dark site mode.
    shikiConfig: {
      theme: 'catppuccin-mocha',
      transformers: [transformerCodeTitle()]
    }
  }
});