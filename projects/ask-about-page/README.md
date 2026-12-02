# ask-about-page

WXT + Svelte browser extension: ask a question about the current page and get a typed answer from TypeSafe Jev (page content is extracted with Readability). Works in Chrome (side panel) and Firefox (sidebar).

## Run

```
pnpm --filter ask-about-page dev           # Chrome
pnpm --filter ask-about-page dev:firefox
pnpm --filter ask-about-page build         # output in .output/ (not dist/, so skipped by the root build)
```

Enter your TypeSafe API key in the side panel; it is stored in the browser's extension storage (`storage.local`). The extension asks for permission to read each site the first time you use it there.
