import { Crepe } from '@milkdown/crepe';
import '@milkdown/crepe/theme/common/style.css';
import '@milkdown/crepe/theme/classic.css';
import './style.css';

const defaultMarkdown = `# Milkdown Crepe

这是一个可以直接在浏览器中访问的 Milkdown / Crepe 编辑器。

## Try it

- 使用 Markdown 语法编辑内容
- 输入 \`/\` 打开 Crepe 命令菜单
- 选中文本查看内联格式工具

> 当前页面由 Vite 提供开发服务。
`;

const root = document.querySelector<HTMLElement>('#crepe-editor');
const status = document.querySelector<HTMLElement>('#editor-status');

if (!root) {
  throw new Error('Missing #crepe-editor mount element');
}

const setStatus = (text: string) => {
  if (status) {
    status.textContent = text;
  }
};

const crepe = new Crepe({
  root,
  defaultValue: defaultMarkdown,
});

try {
  await crepe.create();
  setStatus('Ready');
} catch (error) {
  setStatus('Failed');
  console.error(error);
}

window.addEventListener('beforeunload', () => {
  void crepe.destroy();
});
