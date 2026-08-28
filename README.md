# GitHub One-Click Clone

A browser extension that adds a **Clone** button directly to GitHub repo pages — no terminal, no copying URLs, no `git clone` commands. Click it, and the repo opens straight in VS Code (or GitHub Desktop).

## Why

Cloning a repo usually means: copy the URL → open a terminal → `cd` to the right folder → paste → run. This extension collapses that into one click by using the protocol handlers VS Code and GitHub Desktop already register on your machine (`vscode://` and `x-github-client://`).

## Features

- Injects a **Clone in VS Code** / **Clone in GitHub Desktop** button on any GitHub repo page
- Choice of target app, set once via the extension popup
- Graceful fallback: if the target app isn't installed or the protocol doesn't fire, shows a toast with a "copy clone URL" option instead of failing silently
- Works across GitHub's single-page navigation (no button loss when browsing between repos without a full page reload)

## How it works

GitHub repo pages don't expose a native one-click clone button, but the apps you'd clone into already register their own protocol handlers:

| Target | Protocol |
|---|---|
| VS Code | `vscode://vscode.git/clone?url=<repo>.git` |
| GitHub Desktop | `x-github-client://openRepo/<repo-url>` |

The extension's content script detects when you're on a repo page (`github.com/owner/repo`), injects a button next to GitHub's own UI, and on click, navigates the browser to the relevant protocol URL. The OS/browser takes it from there and hands off to the installed app.

Since there's no reliable browser event for "did the protocol handler actually fire," the extension uses a short blur-detection heuristic — if the tab loses focus shortly after the click, the handoff likely succeeded; if not, it shows a fallback instead of leaving the user guessing.

## Install (development)

1. Clone this repo
2. Go to `chrome://extensions` (or `about:addons` in Firefox)
3. Enable **Developer mode**
4. Click **Load unpacked** and select the project folder
5. Visit any GitHub repo page — the Clone button should appear near the "Code" dropdown

## Usage

1. Click the extension icon and choose your preferred target (VS Code or GitHub Desktop)
2. Visit any repo on GitHub
3. Click **Clone in [target]**
4. If the app is installed, it opens with the clone ready to go. If not, you'll get a toast to copy the clone URL instead

## Project structure

```
github-clone-button/
├── manifest.json
├── icons/
├── scripts/
│   └── content.js      # button injection + protocol firing
├── styles/
│   └── button.css
└── popup/
    ├── popup.html       # target picker UI
    ├── popup.css
    └── popup.js
```

## Roadmap

- [ ] SSH vs HTTPS clone URL toggle
- [ ] Support for GitLab and Bitbucket repo pages
- [ ] Safari support
- [ ] Chrome Web Store / Firefox Add-ons listing

## Browser support

Built on Manifest V3 — works on Chrome, Edge, Brave, and other Chromium-based browsers with no changes. Firefox support works with the same codebase via minor API differences (`browser.*` vs `chrome.*`). Safari would require additional packaging via Xcode and isn't currently supported.

## License

MIT
