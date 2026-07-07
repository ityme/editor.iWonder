import type { MarkdownEditorHandle } from './createMarkdownEditor';

interface MarkdownToolbarOptions {
  requestLinkHref?: () => string | null;
  root?: ParentNode;
}

export function bindMarkdownToolbar(
  editor: MarkdownEditorHandle,
  options: MarkdownToolbarOptions = {},
): () => void {
  const root = options.root ?? document;
  const requestLinkHref =
    options.requestLinkHref ?? (() => window.prompt('Enter link URL'));
  const italicButton = root.querySelector<HTMLButtonElement>('[data-command="italic"]');
  const linkButton = root.querySelector<HTMLButtonElement>('[data-command="link"]');

  const toggleItalic = () => {
    editor.toggleItalic();
  };

  const setLink = () => {
    const href = requestLinkHref();

    if (href === null) {
      return;
    }

    editor.setLink(href);
  };

  italicButton?.addEventListener('click', toggleItalic);
  linkButton?.addEventListener('click', setLink);

  return () => {
    italicButton?.removeEventListener('click', toggleItalic);
    linkButton?.removeEventListener('click', setLink);
  };
}
