# Milkdown Markdown Editor Design

## Goal

Build an independent Markdown editor app under `app/milkdown` using Milkdown's open source packages. This stage only implements the Markdown editor. It does not integrate the existing Excalidraw work, file tree, local file save/open behavior, or automatic editor switching.

## Scope

In scope:

- Create a standalone `Vite + TypeScript` app in `app/milkdown`.
- Use `@milkdown/kit` directly instead of `@milkdown/crepe`.
- Assemble Milkdown through local configuration and official plugins.
- Provide a usable default Markdown document on first load.
- Provide local CSS styling for the editor shell and Markdown content.
- Add lightweight tests for the local editor adapter.
- Keep the app runnable with `npm run dev`, buildable with `npm run build`, and testable with `npm test`.

Out of scope:

- File tree, file persistence, or native file-system integration.
- `.md` / `.ed` mode switching.
- Excalidraw embedding or Excalidraw editing.
- AI, upload, collaboration, or streaming features.
- Modifying Milkdown source code or vendoring Milkdown internals.

## Architecture

The app should be a minimal frontend application with a small local adapter around Milkdown. The page owns layout and mounting. The editor adapter owns Milkdown creation, plugin setup, default content, and teardown.

Planned structure:

```text
app/milkdown/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  vitest.config.ts
  src/
    main.ts
    style.css
    markdown-editor/
      createMarkdownEditor.ts
      defaultMarkdown.ts
      plugins.ts
      theme.css
      createMarkdownEditor.test.ts
```

Responsibilities:

- `main.ts`: find the editor container and mount the Markdown editor.
- `createMarkdownEditor.ts`: expose a small local API for creating and destroying the Milkdown editor.
- `plugins.ts`: define the Milkdown plugin list in one place.
- `defaultMarkdown.ts`: store the initial Markdown document.
- `theme.css`: style Milkdown and ProseMirror DOM output without changing upstream source.
- `style.css`: style the outer app shell.
- `createMarkdownEditor.test.ts`: verify local adapter behavior.

## Milkdown Setup

Use `@milkdown/kit` as the main dependency. The initial plugin set should cover basic Markdown authoring and GitHub-Flavored Markdown behavior while keeping the setup conservative:

- `commonmark`
- `gfm`
- `history`
- `clipboard`
- `listener`
- `cursor`
- `indent`
- `trailing`

The first version should preserve Milkdown and ProseMirror's default editing behavior. Custom shortcuts belong in a future keymap plugin module, not scattered through the app entrypoint.

## Styling

Milkdown should be styled through local CSS only. The first version should provide a clean light theme for the standalone editor:

- Full-window app shell.
- Centered editor area with readable line length.
- Clear styling for headings, paragraphs, lists, blockquotes, code blocks, inline code, links, horizontal rules, and tables.
- Stable editor sizing so the page does not jump during editing.

Future dark theme support should be handled by CSS variables or an additional theme class.

## Error Handling

The app should fail clearly if the editor mount element is missing. The adapter should return a destroy function or editor handle so teardown is explicit and testable.

## Testing

Use `vitest` with `jsdom` for focused tests around local behavior. Tests should not try to verify Milkdown internals. Initial coverage should include:

- Missing mount container returns or throws a clear error.
- A valid mount container calls the Milkdown creation flow.
- Destroying the local editor handle destroys the underlying Milkdown instance.
- Default Markdown content is provided from one centralized module.

## Acceptance Criteria

- `app/milkdown` is a standalone app.
- `npm install` inside `app/milkdown` installs the required dependencies.
- `npm run dev` opens a working Markdown editor.
- `npm run build` completes successfully.
- `npm test` completes successfully.
- Basic Markdown and GFM editing are available through Milkdown.
- Local code only configures, mounts, styles, and tears down Milkdown.
- No Excalidraw directory is read or modified as part of this stage.
