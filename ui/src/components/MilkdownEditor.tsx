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

interface MilkdownEditorProps {
  defaultValue?: string;
  onChange?: (content: string) => void;
}

const MilkdownEditor: React.FC<MilkdownEditorProps> = ({
  defaultValue = "# 欢迎使用 iWonder Editor\n\n这是 **Milkdown Core** 版本，基于 Milkdown 编辑器。\n\n## 功能特性\n\n### Markdown 支持\n- 标准的 Markdown 语法支持\n- GitHub 风格扩展（表格、任务列表等）\n- 行内代码：`console.log('Hello')`\n- **粗体文本**和*斜体文本*\n\n### 编辑功能\n- 撤销/重做功能\n- 实时 Markdown 预览\n- 智能光标定位\n\n### 测试区域\n\n尝试编辑以下内容：\n- `console.log('测试代码')`\n- **重要提示**\n- *斜体文本*\n\n多行代码示例：使用 `npm install` 命令安装依赖，然后运行 `npm run dev` 启动开发服务器。\n\n## 标题层级\n\n### 三级标题\n#### 四级标题\n##### 五级标题\n###### 六级标题\n\n## 代码块\n\n```javascript\nconsole.log('Hello, Milkdown!');\nconst editor = new MilkdownEditor();\n```\n\n## 引用和列表\n\n> 这是一个引用块示例，包含行内代码 `React.createElement`。\n\n- [ ] 待办事项\n- [x] 已完成事项\n- 普通列表项\n",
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
      .use(trailing); // 在文档末尾自动添加段落，便于光标跳出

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
