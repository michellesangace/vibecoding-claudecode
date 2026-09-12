# Session Commands Reference

Commands used while setting up `my-electron-app`, in order, with what each does.

## Checking / installing tools

| Command | What it does |
|---|---|
| `brew --version` | Checks if Homebrew is installed |
| `/bin/bash -c "$(curl -fsSL .../install.sh)"` | Official Homebrew installer script (Node was ultimately installed manually via nodejs.org instead) |

## Project setup

| Command | What it does |
|---|---|
| `mkdir my-electron-app` | Creates a new folder |
| `cd my-electron-app` | Moves into that folder |
| `npm init -y` | Generates a default `package.json` without prompts |
| `npm install electron --save-dev` | Installs Electron as a dev dependency into `node_modules/` |
| `touch main.js index.html` | Creates empty files, ready to open and edit in an editor |

Note: `npm install electron --save-dev` only affects the current folder/project — it installs into that folder's own `node_modules/` and records the dependency in that folder's own `package.json`. A separate Electron project in a separate folder needs its own `npm install electron --save-dev` run inside it.

Note: this project's `package.json` does not list `electron` under `devDependencies` (removed on purpose). The app still runs because `node_modules/electron` already exists on disk from a previous install — `npm run start` uses that directly, it doesn't check `package.json` for it. This only keeps working as long as:
- `node_modules/` is never deleted
- this repo is never cloned fresh elsewhere and expected to work immediately (a fresh clone has no `node_modules/`, and `npm install` would have nothing to fetch without the dependency listed)

## Debugging the Electron launch

| Command | What it does |
|---|---|
| `npm run start` | Runs the `"start"` script in `package.json` (`electron .`) — launches the app |
| `cat node_modules/electron/path.txt` | Shows the expected path to the Electron binary |
| `node node_modules/electron/install.js` | Re-runs Electron's postinstall step to (re)download its binary |
| `ls -la node_modules/electron/dist/Electron.app/Contents/MacOS/` | Verifies the Electron binary exists on disk |
| `echo $ELECTRON_RUN_AS_NODE` | Checks whether this env var is set (forces Electron to run as plain Node, breaking the GUI launch — a known VS Code integrated terminal quirk since VS Code itself is Electron-based) |
| `node_modules/.bin/electron --version` | Checks the Electron binary's version directly |
| `unset ELECTRON_RUN_AS_NODE && electron .` | Fix baked into the `"start"` script so it always unsets the var first |

## Git basics

| Command | What it does |
|---|---|
| `git init` | Turns a folder into a git repository |
| `git branch -M main` | Renames/sets the default branch to `main` |
| `git status` | Shows staged/unstaged/untracked files |
| `git add <files>` | Stages files for commit |
| `git commit -m "..."` | Saves a snapshot of staged changes with a message |
| `git log` | Shows full commit history (author, date, message) |
| `git log --oneline --all --graph` | Compact, visual view of history including branches |
| `git diff <file>` | Shows exact line-by-line changes in a file since the last commit |
| `git show <commit-hash>` | Shows exactly what changed in one specific commit — every file touched and the line-by-line diff |

## Connecting to GitHub

| Command | What it does |
|---|---|
| `git remote add origin <url>` | Links the local repo to a GitHub repo |
| `git ls-remote <url>` | Checks what's already on the remote without downloading it |
| `git fetch origin` | Downloads the remote's history without merging |
| `git merge origin/main --allow-unrelated-histories` | Merges remote content (e.g. existing projects) with local commits |
| `git push -u origin main` | Uploads local commits to GitHub, links local `main` to track remote `main` |

## Fixing commit identity

| Command | What it does |
|---|---|
| `git config user.name "Michelle"` | Sets the name attached to commits (local to this repo only) |
| `git config user.email "michelle22sangace@gmail.com"` | Sets the email attached to commits (local to this repo only) |

Note: only affects **future** commits — past ones keep whatever identity was auto-detected at the time.

## Reorganizing folders

| Command | What it does |
|---|---|
| `git mv <file> <folder>/` | Moves/renames a tracked file, preserving git history as a rename |
| `mv <folder> <destination>` | Plain filesystem move (used for untracked things like `node_modules/`) |
| `git checkout HEAD -- <path>` | Restores a file/folder's working-tree copy to match the last commit (undo local deletion without touching history) |

## Hiding folders locally without removing them from GitHub

| Command | What it does |
|---|---|
| `git sparse-checkout set my-electron-app` | Only checks out `my-electron-app/` locally — other tracked folders (`cloud-drawing/`, `generative-art/`) stay fully in the repo/GitHub but disappear from the local folder |
| `git sparse-checkout disable` | Reverts to showing all folders locally again |

## Final structure

```
vs code/                  (local folder — sparse-checkout active)
├── my-electron-app/      (checked out locally)
├── cloud-drawing/        (hidden locally, still in GitHub repo)
└── generative-art/       (hidden locally, still in GitHub repo)
```

GitHub repo: https://github.com/michellesangace/vibecoding-claudecode
