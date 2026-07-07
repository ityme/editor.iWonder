import { Editor, defaultValueCtx, rootCtx } from '@milkdown/kit/core';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

export interface MarkdownEditorHandle {
  root: HTMLElement;
  destroy: () => Promise<void>;
}

export function getMarkdownEditorRoot(): HTMLElement | null {
  return document.querySelector<HTMLElement>('#markdown-editor');
}

export async function createMarkdownEditor(root: HTMLElement | null): Promise<MarkdownEditorHandle> {
  if (!root) {
    throw new Error('Markdown editor mount element is required');
  }

  const editor = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root);
      ctx.set(defaultValueCtx, defaultMarkdown);
    })
    .use(markdownEditorPlugins);

  await editor.create();

  return {
    root,
    destroy: async () => {
      await editor.destroy();
    },
  };
}
