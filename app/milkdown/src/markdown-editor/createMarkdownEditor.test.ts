import { describe, expect, it } from 'vitest';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPluginGroups, markdownEditorPlugins } from './plugins';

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
