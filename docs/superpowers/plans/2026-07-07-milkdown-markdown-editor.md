# Milkdown Markdown Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an independent Milkdown-based Markdown editor app under `app/milkdown`.

**Architecture:** The app is a minimal Vite + TypeScript frontend. Milkdown is assembled directly with `@milkdown/kit` inside a small local adapter so future theme, shortcut, and plugin changes stay isolated from the app shell.

**Tech Stack:** Vite, TypeScript, Vitest, jsdom, `@milkdown/kit` 7.21.2.

---

## File Structure

- Create `app/milkdown/package.json`: npm scripts and dependencies for the standalone Markdown editor.
- Create `app/milkdown/tsconfig.json`: TypeScript settings for app code and tests.
- Create `app/milkdown/vite.config.ts`: Vite build configuration.
- Create `app/milkdown/vitest.config.ts`: Vitest jsdom configuration.
- Create `app/milkdown/index.html`: host page with one editor mount element.
- Create `app/milkdown/src/main.ts`: app entrypoint that mounts and tears down the editor.
- Create `app/milkdown/src/style.css`: app shell layout.
- Create `app/milkdown/src/markdown-editor/defaultMarkdown.ts`: centralized initial Markdown content.
- Create `app/milkdown/src/markdown-editor/plugins.ts`: official Milkdown plugin list.
- Create `app/milkdown/src/markdown-editor/createMarkdownEditor.ts`: local adapter around Milkdown.
- Create `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts`: focused tests for local adapter behavior.
- Create `app/milkdown/src/markdown-editor/theme.css`: Milkdown and ProseMirror CSS.

## Task 1: Scaffold The Standalone Vite App

**Files:**
- Create: `app/milkdown/package.json`
- Create: `app/milkdown/tsconfig.json`
- Create: `app/milkdown/vite.config.ts`
- Create: `app/milkdown/vitest.config.ts`
- Create: `app/milkdown/index.html`

- [ ] **Step 1: Create package manifest**

Create `app/milkdown/package.json`:

```json
{
  "name": "editor-iwonder-milkdown",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@milkdown/kit": "7.21.2",
    "vite": "^7.0.0",
    "typescript": "^5.8.0"
  },
  "devDependencies": {
    "jsdom": "^26.1.0",
    "vitest": "^3.2.0"
  }
}
```

- [ ] **Step 2: Create TypeScript config**

Create `app/milkdown/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vitest/globals"],
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": false,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 3: Create Vite config**

Create `app/milkdown/vite.config.ts`:

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 5174,
  },
});
```

- [ ] **Step 4: Create Vitest config**

Create `app/milkdown/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
```

- [ ] **Step 5: Create host HTML**

Create `app/milkdown/index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Milkdown Markdown Editor</title>
  </head>
  <body>
    <main class="app-shell">
      <section class="editor-panel" aria-label="Markdown editor">
        <div id="markdown-editor" class="editor-host"></div>
      </section>
    </main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 6: Install dependencies**

Run:

```powershell
cd app\milkdown
npm install
```

Expected: `package-lock.json` is created and npm exits successfully.

- [ ] **Step 7: Verify scripts are discoverable**

Run:

```powershell
npm run
```

Expected: output lists `dev`, `build`, `preview`, and `test`.

- [ ] **Step 8: Commit scaffold**

Run from repo root:

```powershell
git add app\milkdown\package.json app\milkdown\package-lock.json app\milkdown\tsconfig.json app\milkdown\vite.config.ts app\milkdown\vitest.config.ts app\milkdown\index.html
git commit -m "feat: scaffold milkdown app"
```

## Task 2: Add Default Markdown And Plugin Configuration

**Files:**
- Create: `app/milkdown/src/markdown-editor/defaultMarkdown.ts`
- Create: `app/milkdown/src/markdown-editor/plugins.ts`
- Test: `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts`

- [ ] **Step 1: Write failing tests for default content and plugin list**

Create `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts`:

```ts
import { describe, expect, it } from 'vitest';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

describe('markdown editor configuration', () => {
  it('keeps the default markdown document in one module', () => {
    expect(defaultMarkdown).toContain('# Milkdown Markdown Editor');
    expect(defaultMarkdown).toContain('| Feature | Status |');
    expect(defaultMarkdown.trim().length).toBeGreaterThan(100);
  });

  it('uses a conservative official Milkdown plugin set', () => {
    expect(markdownEditorPlugins).toHaveLength(8);
    expect(markdownEditorPlugins.every(Boolean)).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: FAIL because `./defaultMarkdown` and `./plugins` do not exist.

- [ ] **Step 3: Create default Markdown content**

Create `app/milkdown/src/markdown-editor/defaultMarkdown.ts`:

```ts
export const defaultMarkdown = `# Milkdown Markdown Editor

This is an independent Markdown editing surface for editor.iWonder.

## Editing checklist

- Write Markdown directly in the editor.
- Use **bold**, _emphasis_, inline \`code\`, and links.
- Keep this app independent from Excalidraw for this stage.

> Milkdown is assembled through official plugins in this local app.

| Feature | Status |
| --- | --- |
| CommonMark | Enabled |
| GFM | Enabled |
| Local files | Future integration |

\`\`\`ts
const editor = 'Milkdown';
\`\`\`
`;
```

- [ ] **Step 4: Create Milkdown plugin list**

Create `app/milkdown/src/markdown-editor/plugins.ts`:

```ts
import type { MilkdownPlugin } from '@milkdown/kit/ctx';
import { clipboard } from '@milkdown/kit/plugin/clipboard';
import { cursor } from '@milkdown/kit/plugin/cursor';
import { history } from '@milkdown/kit/plugin/history';
import { indent } from '@milkdown/kit/plugin/indent';
import { listener } from '@milkdown/kit/plugin/listener';
import { trailing } from '@milkdown/kit/plugin/trailing';
import { commonmark } from '@milkdown/kit/preset/commonmark';
import { gfm } from '@milkdown/kit/preset/gfm';

export const markdownEditorPlugins: MilkdownPlugin[] = [
  commonmark,
  gfm,
  history,
  clipboard,
  listener,
  cursor,
  indent,
  trailing,
].flat();
```

- [ ] **Step 5: Run tests to verify they pass**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: PASS with 2 tests.

- [ ] **Step 6: Run TypeScript build check**

Run:

```powershell
cd app\milkdown
npm run build
```

Expected: build fails because `src/main.ts` does not exist yet. This is acceptable at this step; the configuration tests are green.

- [ ] **Step 7: Commit configuration modules**

Run from repo root:

```powershell
git add app\milkdown\src\markdown-editor\defaultMarkdown.ts app\milkdown\src\markdown-editor\plugins.ts app\milkdown\src\markdown-editor\createMarkdownEditor.test.ts
git commit -m "feat: configure milkdown plugins"
```

## Task 3: Implement The Milkdown Editor Adapter

**Files:**
- Create: `app/milkdown/src/markdown-editor/createMarkdownEditor.ts`
- Modify: `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts`

- [ ] **Step 1: Extend tests for adapter behavior**

Replace `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts` with:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMarkdownEditor } from './createMarkdownEditor';
import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

const destroy = vi.fn().mockResolvedValue(undefined);
const create = vi.fn().mockResolvedValue({ destroy });
const use = vi.fn().mockReturnThis();
const config = vi.fn().mockReturnThis();
const update = vi.fn();

vi.mock('@milkdown/kit/core', () => ({
  Editor: {
    make: vi.fn(() => ({
      config,
      use,
      create,
      destroy,
    })),
  },
  defaultValueCtx: 'defaultValueCtx',
  rootCtx: 'rootCtx',
}));

describe('markdown editor configuration', () => {
  it('keeps the default markdown document in one module', () => {
    expect(defaultMarkdown).toContain('# Milkdown Markdown Editor');
    expect(defaultMarkdown).toContain('| Feature | Status |');
    expect(defaultMarkdown.trim().length).toBeGreaterThan(100);
  });

  it('uses a conservative official Milkdown plugin set', () => {
    expect(markdownEditorPlugins).toHaveLength(8);
    expect(markdownEditorPlugins.every(Boolean)).toBe(true);
  });
});

describe('createMarkdownEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a missing mount element with a clear error', async () => {
    await expect(createMarkdownEditor(null)).rejects.toThrow(
      'Markdown editor mount element is required',
    );
  });

  it('configures root, default value, plugins, and creates the editor', async () => {
    const root = document.createElement('div');

    const handle = await createMarkdownEditor(root);
    const configure = config.mock.calls[0]?.[0] as (ctx: { set: typeof update }) => void;
    configure({ set: update });

    expect(update).toHaveBeenCalledWith('rootCtx', root);
    expect(update).toHaveBeenCalledWith('defaultValueCtx', defaultMarkdown);
    expect(use).toHaveBeenCalledWith(markdownEditorPlugins);
    expect(create).toHaveBeenCalledTimes(1);
    expect(handle.root).toBe(root);
  });

  it('destroys the underlying Milkdown editor', async () => {
    const root = document.createElement('div');
    const handle = await createMarkdownEditor(root);

    await handle.destroy();

    expect(destroy).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: FAIL because `./createMarkdownEditor` does not exist.

- [ ] **Step 3: Create editor adapter**

Create `app/milkdown/src/markdown-editor/createMarkdownEditor.ts`:

```ts
import { defaultValueCtx, Editor, rootCtx } from '@milkdown/kit/core';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

export interface MarkdownEditorHandle {
  root: HTMLElement;
  destroy: () => Promise<void>;
}

export async function createMarkdownEditor(
  root: HTMLElement | null,
): Promise<MarkdownEditorHandle> {
  if (!root) {
    throw new Error('Markdown editor mount element is required');
  }

  const editor = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root);
      ctx.set(defaultValueCtx, defaultMarkdown);
    })
    .use(markdownEditorPlugins);

  await editor.create();

  return {
    root,
    destroy: async () => {
      await editor.destroy();
    },
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: PASS with 5 tests.

- [ ] **Step 5: Run TypeScript build check**

Run:

```powershell
cd app\milkdown
npm run build
```

Expected: build fails because `src/main.ts` does not exist yet. This is acceptable at this step; adapter tests are green.

- [ ] **Step 6: Commit adapter**

Run from repo root:

```powershell
git add app\milkdown\src\markdown-editor\createMarkdownEditor.ts app\milkdown\src\markdown-editor\createMarkdownEditor.test.ts
git commit -m "feat: add milkdown editor adapter"
```

## Task 4: Add App Entrypoint And Styling

**Files:**
- Create: `app/milkdown/src/main.ts`
- Create: `app/milkdown/src/style.css`
- Create: `app/milkdown/src/markdown-editor/theme.css`
- Modify: `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts`

- [ ] **Step 1: Add a failing integration test for the mount selector helper**

Replace `app/milkdown/src/markdown-editor/createMarkdownEditor.test.ts` with:

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMarkdownEditor, getMarkdownEditorRoot } from './createMarkdownEditor';
import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

const destroy = vi.fn().mockResolvedValue(undefined);
const create = vi.fn().mockResolvedValue({ destroy });
const use = vi.fn().mockReturnThis();
const config = vi.fn().mockReturnThis();
const update = vi.fn();

vi.mock('@milkdown/kit/core', () => ({
  Editor: {
    make: vi.fn(() => ({
      config,
      use,
      create,
      destroy,
    })),
  },
  defaultValueCtx: 'defaultValueCtx',
  rootCtx: 'rootCtx',
}));

describe('markdown editor configuration', () => {
  it('keeps the default markdown document in one module', () => {
    expect(defaultMarkdown).toContain('# Milkdown Markdown Editor');
    expect(defaultMarkdown).toContain('| Feature | Status |');
    expect(defaultMarkdown.trim().length).toBeGreaterThan(100);
  });

  it('uses a conservative official Milkdown plugin set', () => {
    expect(markdownEditorPlugins).toHaveLength(8);
    expect(markdownEditorPlugins.every(Boolean)).toBe(true);
  });
});

describe('getMarkdownEditorRoot', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('finds the configured markdown editor mount element', () => {
    document.body.innerHTML = '<div id="markdown-editor"></div>';

    expect(getMarkdownEditorRoot()).toBeInstanceOf(HTMLElement);
  });

  it('returns null when the mount element is missing', () => {
    expect(getMarkdownEditorRoot()).toBeNull();
  });
});

describe('createMarkdownEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a missing mount element with a clear error', async () => {
    await expect(createMarkdownEditor(null)).rejects.toThrow(
      'Markdown editor mount element is required',
    );
  });

  it('configures root, default value, plugins, and creates the editor', async () => {
    const root = document.createElement('div');

    const handle = await createMarkdownEditor(root);
    const configure = config.mock.calls[0]?.[0] as (ctx: { set: typeof update }) => void;
    configure({ set: update });

    expect(update).toHaveBeenCalledWith('rootCtx', root);
    expect(update).toHaveBeenCalledWith('defaultValueCtx', defaultMarkdown);
    expect(use).toHaveBeenCalledWith(markdownEditorPlugins);
    expect(create).toHaveBeenCalledTimes(1);
    expect(handle.root).toBe(root);
  });

  it('destroys the underlying Milkdown editor', async () => {
    const root = document.createElement('div');
    const handle = await createMarkdownEditor(root);

    await handle.destroy();

    expect(destroy).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: FAIL because `getMarkdownEditorRoot` is not exported yet.

- [ ] **Step 3: Add mount selector helper**

Replace `app/milkdown/src/markdown-editor/createMarkdownEditor.ts` with:

```ts
import { defaultValueCtx, Editor, rootCtx } from '@milkdown/kit/core';

import { defaultMarkdown } from './defaultMarkdown';
import { markdownEditorPlugins } from './plugins';

export interface MarkdownEditorHandle {
  root: HTMLElement;
  destroy: () => Promise<void>;
}

export function getMarkdownEditorRoot(): HTMLElement | null {
  return document.querySelector<HTMLElement>('#markdown-editor');
}

export async function createMarkdownEditor(
  root: HTMLElement | null,
): Promise<MarkdownEditorHandle> {
  if (!root) {
    throw new Error('Markdown editor mount element is required');
  }

  const editor = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root);
      ctx.set(defaultValueCtx, defaultMarkdown);
    })
    .use(markdownEditorPlugins);

  await editor.create();

  return {
    root,
    destroy: async () => {
      await editor.destroy();
    },
  };
}
```

- [ ] **Step 4: Add app entrypoint**

Create `app/milkdown/src/main.ts`:

```ts
import './style.css';
import './markdown-editor/theme.css';

import { createMarkdownEditor, getMarkdownEditorRoot } from './markdown-editor/createMarkdownEditor';

const editorHandle = await createMarkdownEditor(getMarkdownEditorRoot());

window.addEventListener('beforeunload', () => {
  void editorHandle.destroy();
});
```

- [ ] **Step 5: Add app shell styles**

Create `app/milkdown/src/style.css`:

```css
:root {
  color: #18202f;
  background: #eef2f7;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

html,
body {
  width: 100%;
  min-width: 320px;
  min-height: 100%;
  margin: 0;
}

body {
  min-height: 100vh;
}

.app-shell {
  min-height: 100vh;
  padding: 32px;
}

.editor-panel {
  width: min(100%, 1040px);
  min-height: calc(100vh - 64px);
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid #d8dee8;
  border-radius: 8px;
  box-shadow: 0 24px 70px rgb(27 39 63 / 12%);
}

.editor-host {
  min-height: calc(100vh - 66px);
}

@media (max-width: 720px) {
  .app-shell {
    padding: 12px;
  }

  .editor-panel,
  .editor-host {
    min-height: calc(100vh - 24px);
  }
}
```

- [ ] **Step 6: Add Milkdown theme styles**

Create `app/milkdown/src/markdown-editor/theme.css`:

```css
.milkdown {
  min-height: inherit;
}

.milkdown .editor {
  min-height: inherit;
  padding: 56px 72px;
  outline: none;
}

.milkdown .ProseMirror {
  max-width: 780px;
  min-height: calc(100vh - 178px);
  margin: 0 auto;
  outline: none;
  color: #18202f;
  font-size: 17px;
  line-height: 1.72;
}

.milkdown .ProseMirror > *:first-child {
  margin-top: 0;
}

.milkdown .ProseMirror h1,
.milkdown .ProseMirror h2,
.milkdown .ProseMirror h3,
.milkdown .ProseMirror h4,
.milkdown .ProseMirror h5,
.milkdown .ProseMirror h6 {
  margin: 1.45em 0 0.55em;
  color: #101828;
  line-height: 1.22;
}

.milkdown .ProseMirror h1 {
  font-size: 2.25rem;
}

.milkdown .ProseMirror h2 {
  padding-bottom: 0.3em;
  border-bottom: 1px solid #e4e9f1;
  font-size: 1.6rem;
}

.milkdown .ProseMirror h3 {
  font-size: 1.25rem;
}

.milkdown .ProseMirror p,
.milkdown .ProseMirror ul,
.milkdown .ProseMirror ol,
.milkdown .ProseMirror blockquote,
.milkdown .ProseMirror pre,
.milkdown .ProseMirror table {
  margin: 0.85em 0;
}

.milkdown .ProseMirror a {
  color: #1f6feb;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.milkdown .ProseMirror blockquote {
  padding: 0.15em 1em;
  border-left: 4px solid #b8c2d6;
  color: #526071;
  background: #f7f9fc;
}

.milkdown .ProseMirror code {
  padding: 0.16em 0.35em;
  border-radius: 5px;
  background: #edf1f7;
  color: #a12646;
  font-family: "Cascadia Code", "SFMono-Regular", Consolas, monospace;
  font-size: 0.9em;
}

.milkdown .ProseMirror pre {
  overflow-x: auto;
  padding: 16px 18px;
  border-radius: 8px;
  background: #111827;
  color: #f8fafc;
}

.milkdown .ProseMirror pre code {
  padding: 0;
  background: transparent;
  color: inherit;
}

.milkdown .ProseMirror hr {
  height: 1px;
  margin: 2em 0;
  border: 0;
  background: #d8dee8;
}

.milkdown .ProseMirror table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95em;
}

.milkdown .ProseMirror th,
.milkdown .ProseMirror td {
  padding: 8px 10px;
  border: 1px solid #d8dee8;
}

.milkdown .ProseMirror th {
  background: #f3f6fb;
  font-weight: 650;
}

.milkdown .ProseMirror ul,
.milkdown .ProseMirror ol {
  padding-left: 1.4em;
}

.milkdown .ProseMirror-focused {
  outline: none;
}

@media (max-width: 720px) {
  .milkdown .editor {
    padding: 32px 20px;
  }

  .milkdown .ProseMirror {
    min-height: calc(100vh - 88px);
    font-size: 16px;
  }
}
```

- [ ] **Step 7: Run tests to verify they pass**

Run:

```powershell
cd app\milkdown
npm test -- src/markdown-editor/createMarkdownEditor.test.ts
```

Expected: PASS with 7 tests.

- [ ] **Step 8: Run production build**

Run:

```powershell
cd app\milkdown
npm run build
```

Expected: TypeScript and Vite build both complete successfully.

- [ ] **Step 9: Commit app entrypoint and styles**

Run from repo root:

```powershell
git add app\milkdown\src\main.ts app\milkdown\src\style.css app\milkdown\src\markdown-editor\theme.css app\milkdown\src\markdown-editor\createMarkdownEditor.ts app\milkdown\src\markdown-editor\createMarkdownEditor.test.ts
git commit -m "feat: mount milkdown markdown editor"
```

## Task 5: Final Verification And Local Run

**Files:**
- No planned file edits.

- [ ] **Step 1: Run all tests**

Run:

```powershell
cd app\milkdown
npm test
```

Expected: PASS.

- [ ] **Step 2: Run production build**

Run:

```powershell
cd app\milkdown
npm run build
```

Expected: PASS and `app/milkdown/dist` is generated.

- [ ] **Step 3: Start local dev server**

Run:

```powershell
cd app\milkdown
npm run dev -- --host 127.0.0.1 --port 5174
```

Expected: Vite prints a local URL such as `http://127.0.0.1:5174/`.

- [ ] **Step 4: Manually verify editor behavior**

Open the Vite URL and verify:

- The page displays the default Markdown document.
- The editor accepts typing.
- Markdown shortcuts such as `# Heading`, `- list item`, and fenced code blocks work.
- GFM table content renders as an editable table.
- The page does not show file-tree, save/open, or Excalidraw UI.

- [ ] **Step 5: Check git status**

Run from repo root:

```powershell
git status --short
```

Expected: only intentionally untracked or ignored local runtime artifacts remain. `app/excalidraw` changes are not part of this task.

## Self-Review

Spec coverage:

- Standalone `app/milkdown` app is covered by Task 1 and Task 4.
- Direct `@milkdown/kit` usage is covered by Task 2 and Task 3.
- Default Markdown, styling, lifecycle, tests, build, and dev run are covered by Tasks 2 through 5.
- File tree, persistence, `.md` / `.ed` switching, Excalidraw integration, AI, upload, collaboration, and Milkdown source modification are excluded from every task.

Placeholder scan:

- No placeholder strings, deferred implementation steps, or unspecified code blocks are intentionally left in this plan.

Type consistency:

- `MarkdownEditorHandle`, `createMarkdownEditor`, `getMarkdownEditorRoot`, `defaultMarkdown`, and `markdownEditorPlugins` are introduced before use.
- Milkdown imports use the current `@milkdown/kit` 7.21.2 subpath exports checked during planning.
