import type { MilkdownPlugin } from '@milkdown/kit/ctx';
import { clipboard } from '@milkdown/kit/plugin/clipboard';
import { cursor } from '@milkdown/kit/plugin/cursor';
import { history } from '@milkdown/kit/plugin/history';
import { indent } from '@milkdown/kit/plugin/indent';
import { listener } from '@milkdown/kit/plugin/listener';
import { trailing } from '@milkdown/kit/plugin/trailing';
import { commonmark } from '@milkdown/kit/preset/commonmark';
import { gfm } from '@milkdown/kit/preset/gfm';

type MarkdownEditorPluginGroup = MilkdownPlugin | MilkdownPlugin[];

export const markdownEditorPluginGroups: MarkdownEditorPluginGroup[] = [
  commonmark,
  gfm,
  history,
  clipboard,
  listener,
  cursor,
  indent,
  trailing,
];

export const markdownEditorPlugins: MilkdownPlugin[] = markdownEditorPluginGroups.flat();
