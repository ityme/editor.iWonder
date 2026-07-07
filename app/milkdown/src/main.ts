import '@milkdown/kit/prose/view/style/prosemirror.css';
import '@milkdown/kit/prose/tables/style/tables.css';
import '@milkdown/kit/prose/gapcursor/style/gapcursor.css';
import './style.css';
import './markdown-editor/theme.css';

import { createMarkdownEditor, getMarkdownEditorRoot } from './markdown-editor/createMarkdownEditor';

const editorHandle = await createMarkdownEditor(getMarkdownEditorRoot());

window.addEventListener('beforeunload', () => {
  void editorHandle.destroy();
});
