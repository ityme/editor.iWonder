/**
 * Mark Boundary Plugin
 * 解决 Milkdown/ProseMirror 中行内标签和前缀标签的删除问题
 * 
 * 功能：
 * 1. 成对标签（`text`、**text**、*text*）一键删除样式但保留内容
 * 2. 前缀标签（### 标题）一次性删除整个样式
 */

import { $prose } from "@milkdown/utils";
import { Plugin, PluginKey } from "@milkdown/prose/state";
import { TextSelection } from "@milkdown/prose/state";

export const markBoundaryPluginKey = new PluginKey("MARK_BOUNDARY");

export const markBoundaryPlugin = $prose(() => {
  return new Plugin({
    key: markBoundaryPluginKey,
    
    props: {
      
      handleKeyDown(view, event) {
        const { state, dispatch } = view;
        const { selection, doc, schema } = state;

        // 处理 Backspace 键
        if (event.key === "Backspace") {
          return handleBackspace(view, event);
        }

        // 处理 Delete 键
        if (event.key === "Delete") {
          return handleDelete(view, event);
        }

        return false;
      }
    }
  });
});

// 处理 Backspace 键
function handleBackspace(view: any, event: KeyboardEvent): boolean {
  const { state, dispatch } = view;
  const { selection, doc, schema } = state;

  if (!(selection instanceof TextSelection)) return false;

  const { $cursor } = selection;
  if (!$cursor) return false;

  const pos = $cursor.pos;

  // 1. 检查是否在标题开头（处理前缀标签一次性删除）
  if (handleHeadingBackspace(view, pos)) {
    return true;
  }

  // 2. 检查是否可以删除成对标签样式
  if (handleMarkRemoval(view, pos, "backspace")) {
    return true;
  }

  return false;
}

// 处理 Delete 键
function handleDelete(view: any, event: KeyboardEvent): boolean {
  const { state } = view;
  const { selection } = state;

  if (!(selection instanceof TextSelection)) return false;

  const { $cursor } = selection;
  if (!$cursor) return false;

  const pos = $cursor.pos;

  // 检查是否可以删除成对标签样式
  if (handleMarkRemoval(view, pos, "delete")) {
    return true;
  }

  return false;
}

// 处理标题的一次性删除
function handleHeadingBackspace(view: any, pos: number): boolean {
  const { state, dispatch } = view;
  const { doc, schema } = state;

  const $pos = doc.resolve(pos);
  const parent = $pos.parent;

  // 检查是否在标题节点中且在行首
  if (parent.type.name.startsWith('heading') && $pos.parentOffset === 0) {
    // 获取标题内容
    const content = parent.textContent;
    
    // 创建事务：将标题转换为普通段落
    const tr = state.tr;
    const start = $pos.start();
    const end = $pos.end();
    
    // 删除整个标题节点，替换为普通段落
    tr.replaceWith(
      start - 1, 
      end + 1, 
      schema.nodes.paragraph.create(null, content ? [schema.text(content)] : [])
    );
    
    // 设置光标位置到段落开头
    tr.setSelection(TextSelection.create(tr.doc, start));
    
    dispatch(tr);
    return true;
  }

  return false;
}

// 处理成对标签的删除
function handleMarkRemoval(view: any, pos: number, action: "backspace" | "delete"): boolean {
  const { state, dispatch } = view;
  const { doc, schema } = state;

  const $pos = doc.resolve(pos);
  const marks = $pos.marks();

  if (marks.length === 0) return false;

  // 检查是否按下了特定组合键（如 Ctrl+Backspace 或 Cmd+Backspace）
  const shouldRemoveMark = event.ctrlKey || event.metaKey;

  if (!shouldRemoveMark) return false;

  // 为每个 mark 找到其范围并移除
  let tr = state.tr;
  let hasChanges = false;

  marks.forEach(mark => {
    const range = getMarkRange($pos, mark);
    if (range) {
      // 移除该 mark
      tr = tr.removeMark(range.start, range.end, mark);
      hasChanges = true;
    }
  });

  if (hasChanges) {
    dispatch(tr);
    return true;
  }

  return false;
}

// 获取 mark 的范围
function getMarkRange($pos: any, mark: any): { start: number; end: number } | null {
  const doc = $pos.doc;
  let start = $pos.pos;
  let end = $pos.pos;

  // 向前查找 mark 的起始位置
  while (start > 0) {
    const $prevPos = doc.resolve(start - 1);
    const prevMarks = $prevPos.marks();
    if (!prevMarks.some((m: any) => m.type === mark.type)) {
      break;
    }
    start--;
  }

  // 向后查找 mark 的结束位置
  while (end < doc.content.size) {
    const $nextPos = doc.resolve(end);
    const nextMarks = $nextPos.marks();
    if (!nextMarks.some((m: any) => m.type === mark.type)) {
      break;
    }
    end++;
  }

  return start < end ? { start, end } : null;
}


