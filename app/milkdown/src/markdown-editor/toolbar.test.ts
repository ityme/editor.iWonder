import { describe, expect, it, vi } from 'vitest';

import { bindMarkdownToolbar } from './toolbar';
import type { MarkdownEditorHandle } from './createMarkdownEditor';

function createHandle(): MarkdownEditorHandle {
  return {
    root: document.createElement('div'),
    destroy: vi.fn(),
    setLink: vi.fn(() => true),
    toggleItalic: vi.fn(() => true),
  };
}

describe('bindMarkdownToolbar', () => {
  it('runs italic command when the italic button is clicked', () => {
    document.body.innerHTML = '<button data-command="italic"></button>';
    const handle = createHandle();

    bindMarkdownToolbar(handle);
    document.querySelector<HTMLButtonElement>('[data-command="italic"]')?.click();

    expect(handle.toggleItalic).toHaveBeenCalledTimes(1);
  });

  it('runs link command with requested href when the link button is clicked', () => {
    document.body.innerHTML = '<button data-command="link"></button>';
    const handle = createHandle();

    bindMarkdownToolbar(handle, { requestLinkHref: () => 'https://example.com' });
    document.querySelector<HTMLButtonElement>('[data-command="link"]')?.click();

    expect(handle.setLink).toHaveBeenCalledWith('https://example.com');
  });

  it('does not run link command when the prompt is cancelled', () => {
    document.body.innerHTML = '<button data-command="link"></button>';
    const handle = createHandle();

    bindMarkdownToolbar(handle, { requestLinkHref: () => null });
    document.querySelector<HTMLButtonElement>('[data-command="link"]')?.click();

    expect(handle.setLink).not.toHaveBeenCalled();
  });
});
