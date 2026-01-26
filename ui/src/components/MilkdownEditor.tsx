import { useEffect, useRef } from "react";
import { Editor, rootCtx, defaultValueCtx } from "@milkdown/core";
import { commonmark } from "@milkdown/preset-commonmark";
import { gfm } from "@milkdown/preset-gfm";
import { history } from "@milkdown/plugin-history";
import { listener, listenerCtx } from "@milkdown/plugin-listener";
import { automd } from "@milkdown/plugin-automd";
import { cursor } from "@milkdown/plugin-cursor";
import { trailing } from "@milkdown/plugin-trailing";
import { nord } from "@milkdown/theme-nord";
import "@milkdown/theme-nord/style.css";
import "./MilkdownEditor.css";

// 自定义插件：解决 mark 边界光标跳出问题
import { markBoundaryPlugin } from "../plugins/markBoundaryPlugin";
import "../plugins/placeholderStyles.css";

interface MilkdownEditorProps {
  defaultValue?: string;
  onChange?: (content: string) => void;
}

const MilkdownEditor: React.FC<MilkdownEditorProps> = ({
  defaultValue = "# 欢迎使用 iWonder Editor\n\n这是 **Milkdown Core** 版本，支持智能标签删除功能。\n\n## 新功能说明\n\n### 成对标签删除\n- 在 `行内代码`、**粗体**、*斜体* 等标签内\n- 按 **Ctrl+Backspace** (Win) 或 **Cmd+Backspace** (Mac) 可删除样式但保留内容\n\n### 标题一键删除\n- 在 ### 标题行首按 **Backspace** 可一次性删除整个标题样式\n- 不再需要依次删除 ### -> ## -> #\n\n### 测试区域\n\n试试这些功能：\n- `console.log()` ← 在此按 Ctrl+Backspace\n- **重要提示** ← 在此按 Ctrl+Backspace  \n- *斜体文本* ← 在此按 Ctrl+Backspace\n\n### 标题测试\n\n在下面标题的行首按 Backspace 测试：\n\n#### 这是四级标题\n##### 这是五级标题\n###### 这是六级标题\n\n## 其他功能\n\n```javascript\nconsole.log('Hello, Milkdown Core!');\n```\n\n> 引用块示例\n\n- [ ] 任务列表\n- [x] 已完成任务\n",
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<Editor | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!editorRef.current || initializedRef.current) return;

    initializedRef.current = true;

    const editor = Editor.make()
      .config((ctx) => {
        // 设置编辑器根元素
        ctx.set(rootCtx, editorRef.current!);
        // 设置默认内容
        ctx.set(defaultValueCtx, defaultValue);
        // 设置监听器
        if (onChange) {
          ctx.get(listenerCtx).markdownUpdated((_, markdown) => {
            onChange(markdown);
          });
        }
      })
      .config(nord) // 使用 Nord 主题
      .use(commonmark) // Markdown 基础语法
      .use(gfm) // GitHub 风格扩展（表格、任务列表等）
      .use(history) // 撤销/重做
      .use(listener) // 内容变化监听
      .use(automd) // 自动 Markdown 标记同步（解决先输入标签再填内容的问题）
      .use(cursor) // 光标插件
      .use(trailing) // 在文档末尾自动添加段落，便于光标跳出
      .use(markBoundaryPlugin); // 解决 mark 边界光标跳出问题

    editor.create().then(() => {
      editorInstanceRef.current = editor;
    });

    return () => {
      if (editorInstanceRef.current) {
        editorInstanceRef.current.destroy();
        editorInstanceRef.current = null;
        initializedRef.current = false;
      }
    };
  }, [defaultValue, onChange]);

  return <div ref={editorRef} className="milkdown-editor" />;
};

export default MilkdownEditor;
