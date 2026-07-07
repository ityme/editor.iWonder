import '@milkdown/kit/prose/view/style/prosemirror.css';
import '@milkdown/kit/prose/tables/style/tables.css';
import '@milkdown/kit/prose/gapcursor/style/gapcursor.css';
import './style.css';
import './markdown-editor/theme.css';

import { createMarkdownEditor, getMarkdownEditorRoot } from './markdown-editor/createMarkdownEditor';
import { bindMarkdownToolbar } from './markdown-editor/toolbar';

const editorHandle = await createMarkdownEditor(getMarkdownEditorRoot());
const destroyToolbar = bindMarkdownToolbar(editorHandle);

window.addEventListener('beforeunload', () => {
  destroyToolbar();
  void editorHandle.destroy();
});
