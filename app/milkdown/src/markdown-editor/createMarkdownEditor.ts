import { Editor, commandsCtx, defaultValueCtx, rootCtx } from '@milkdown/kit/core';
import { toggleEmphasisCommand, toggleLinkCommand } from '@milkdown/kit/preset/commonmark';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

export interface MarkdownEditorHandle {
  root: HTMLElement;
  setLink: (href: string) => boolean;
  toggleItalic: () => boolean;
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
    setLink: (href) => {
      const normalizedHref = href.trim();

      if (!normalizedHref) {
        return false;
      }

      return editor.action((ctx) =>
        ctx.get(commandsCtx).call(toggleLinkCommand.key, { href: normalizedHref }),
      );
    },
    toggleItalic: () => editor.action((ctx) => ctx.get(commandsCtx).call(toggleEmphasisCommand.key)),
    destroy: async () => {
      await editor.destroy();
    },
  };
}
