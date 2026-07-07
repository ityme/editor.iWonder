import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toggleEmphasisCommand, toggleLinkCommand } from '@milkdown/kit/preset/commonmark';

import { createMarkdownEditor, getMarkdownEditorRoot } from './createMarkdownEditor';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPluginGroups, markdownEditorPlugins } from './plugins';

const coreMocks = vi.hoisted(() => {
  const commandCall = vi.fn(() => true);
  const destroy = vi.fn().mockResolvedValue(undefined);
  const create = vi.fn().mockResolvedValue(undefined);
  const use = vi.fn().mockReturnThis();
  const config = vi.fn().mockReturnThis();
  const get = vi.fn(() => ({ call: commandCall }));
  const action = vi.fn((callback: (ctx: { get: typeof get }) => unknown) => callback({ get }));

  return { action, commandCall, config, create, destroy, get, use, update: vi.fn() };
});

vi.mock('@milkdown/kit/core', () => ({
  Editor: {
    make: vi.fn(() => ({
      action: coreMocks.action,
      config: coreMocks.config,
      use: coreMocks.use,
      create: coreMocks.create,
      destroy: coreMocks.destroy,
    })),
  },
  commandsCtx: 'commandsCtx',
  defaultValueCtx: 'defaultValueCtx',
  rootCtx: 'rootCtx',
}));

beforeEach(() => {
  coreMocks.action.mockClear();
  coreMocks.commandCall.mockClear();
  coreMocks.config.mockClear();
  coreMocks.create.mockClear();
  coreMocks.destroy.mockClear();
  coreMocks.get.mockClear();
  coreMocks.use.mockClear();
  coreMocks.update.mockClear();
});

describe('markdown editor configuration', () => {
  it('keeps the default markdown document in one module', () => {
    expect(defaultMarkdown).toContain('# Milkdown Markdown Editor');
    expect(defaultMarkdown).toContain('- [x] Write Markdown directly in the editor.');
    expect(defaultMarkdown).toContain('> Milkdown is assembled through official plugins in this local app.');
    expect(defaultMarkdown).toContain('| Feature | Status |');
    expect(defaultMarkdown).toContain('```ts');
    expect(defaultMarkdown.trim().length).toBeGreaterThan(100);
  });

  it('uses a conservative official Milkdown plugin set', () => {
    expect(markdownEditorPluginGroups).toHaveLength(8);
    expect(markdownEditorPlugins.length).toBeGreaterThan(markdownEditorPluginGroups.length);
    expect(markdownEditorPlugins.every(Boolean)).toBe(true);
  });
});

describe('createMarkdownEditor', () => {
  it('rejects a missing mount element', async () => {
    await expect(createMarkdownEditor(null)).rejects.toThrow(
      'Markdown editor mount element is required',
    );
  });

  it('configures the mount element and default markdown', async () => {
    const root = document.createElement('div');

    await createMarkdownEditor(root);

    const configure = coreMocks.config.mock.calls[0]?.[0];
    expect(configure).toBeTypeOf('function');

    configure({ set: coreMocks.update });

    expect(coreMocks.update).toHaveBeenCalledWith('rootCtx', root);
    expect(coreMocks.update).toHaveBeenCalledWith('defaultValueCtx', defaultMarkdown);
  });

  it('passes the flattened markdown editor plugins to Milkdown', async () => {
    await createMarkdownEditor(document.createElement('div'));

    expect(coreMocks.use).toHaveBeenCalledTimes(1);
    expect(coreMocks.use).toHaveBeenCalledWith(markdownEditorPlugins);
  });

  it('creates the Milkdown editor once', async () => {
    await createMarkdownEditor(document.createElement('div'));

    expect(coreMocks.create).toHaveBeenCalledTimes(1);
  });

  it('destroys the underlying Milkdown editor from the returned handle', async () => {
    const root = document.createElement('div');
    const handle = await createMarkdownEditor(root);

    await handle.destroy();

    expect(handle.root).toBe(root);
    expect(coreMocks.destroy).toHaveBeenCalledTimes(1);
  });

  it('toggles italic formatting through Milkdown commands', async () => {
    const handle = await createMarkdownEditor(document.createElement('div'));

    const result = handle.toggleItalic();

    expect(result).toBe(true);
    expect(coreMocks.get).toHaveBeenCalledWith('commandsCtx');
    expect(coreMocks.commandCall).toHaveBeenCalledWith(toggleEmphasisCommand.key);
  });

  it('sets a link on the current selection through Milkdown commands', async () => {
    const handle = await createMarkdownEditor(document.createElement('div'));

    const result = handle.setLink(' https://example.com ');

    expect(result).toBe(true);
    expect(coreMocks.get).toHaveBeenCalledWith('commandsCtx');
    expect(coreMocks.commandCall).toHaveBeenCalledWith(toggleLinkCommand.key, {
      href: 'https://example.com',
    });
  });

  it('does not run a link command for an empty URL', async () => {
    const handle = await createMarkdownEditor(document.createElement('div'));

    const result = handle.setLink('   ');

    expect(result).toBe(false);
    expect(coreMocks.commandCall).not.toHaveBeenCalled();
  });
});

describe('getMarkdownEditorRoot', () => {
  it('finds the markdown editor mount element', () => {
    document.body.innerHTML = '<div id="markdown-editor"></div>';

    expect(getMarkdownEditorRoot()).toBe(document.querySelector('#markdown-editor'));
  });

  it('returns null when the markdown editor mount element is missing', () => {
    document.body.innerHTML = '';

    expect(getMarkdownEditorRoot()).toBeNull();
  });
});
