import { unified } from "unified";
import remarkParse from "remark-parse";

const markdown = `# 一级标题

这是一段普通文本，包含 **粗体** 和 *斜体* 以及 \`行内代码\`。

## 二级标题

- 列表项1
- 列表项2
  - 嵌套列表

### 三级标题

> 这是一个引用块

\`\`\`javascript
console.log('代码块');
\`\`\`

[链接文本](https://example.com)

![图片](image.png)
`;

const tree = unified()
  .use(remarkParse)
  .parse(markdown);

console.log(JSON.stringify(tree, null, 2));
