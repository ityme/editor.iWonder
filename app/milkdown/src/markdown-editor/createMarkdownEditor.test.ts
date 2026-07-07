import { describe, expect, it } from 'vitest';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

describe('markdown editor configuration', () => {
  it('keeps the default markdown document in one module', () => {
    expect(defaultMarkdown).toContain('# Milkdown Markdown Editor');
    expect(defaultMarkdown).toContain('| Feature | Status |');
    expect(defaultMarkdown.trim().length).toBeGreaterThan(100);
  });

  it('uses a conservative official Milkdown plugin set', () => {
    expect(markdownEditorPlugins).toHaveLength(8);
    expect(markdownEditorPlugins.every(Boolean)).toBe(true);
  });
});
