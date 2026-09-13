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
never delete `node_modules/`
this repo is never cloned fresh elsewhere and expected to work immediately (a fresh clone has no `node_modules/`, and `npm install` would have nothing to fetch without the dependency listed)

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

## Understanding script.js (the calendar code)

- `function updateCalendar() { ... }` defines a reusable block of instructions — nothing runs yet. `updateCalendar()` (no `function` keyword, no body) is the separate line that actually calls/runs it.
- Names like `updateCalendar`, `now`, `day`, `month`, `monthNames` are all made up by whoever wrote the code — you could rename any of them freely. `Date`, `new`, `.getDate()`, `.getMonth()`, `document`, `.getElementById()`, `.textContent`, `function`, `const` are all built-in JavaScript/browser features with fixed spelling — get those wrong and it breaks.
- `new Date()` grabs a snapshot of the current date/time.
- `.getDate()` returns the day-of-month ready to use (e.g. `13`).
- `.getMonth()` returns a number 0-11 (January = `0`), not a name — that's why the code needs `monthNames[now.getMonth()]` to translate that number into an actual readable month name.
- `document` represents the live, loaded HTML page in memory. `document.getElementById('day')` reaches into `index.html` and grabs the exact element with `id="day"`, so `.textContent = day` can insert the real value into it.
- Bracket cheat sheet: `()` = calling a function / holding its inputs, `{}` = wrapping a block of code, `[]` = arrays and picking an item out of one by position.
- `const` = a variable that's set once and never reassigned — that's every variable in this script.

## CSS selectors: class vs id

- In CSS, `.` targets a class and `#` targets an id — `.title { }` matches `class="title"` in HTML, `#day { }` matches `id="day"`.
- The real deciding factor isn't style preference — it's whether JavaScript needs to grab that exact element. `getElementById()` only works with an `id`, never a `class`, so `#day`/`#month` had to be ids because `script.js` calls `document.getElementById('day')` and `document.getElementById('month')`.
- `.title` stayed a class because nothing in `script.js` ever references it — it exists purely for CSS to style, and styling alone doesn't require an `id`.
- Get the symbol wrong (e.g. write `.day` when the HTML has `id="day"`) and the rule just silently fails to match — no error, the style just never applies.

## Saving in VS Code

- `Cmd+S` / `File > Save` only saves the currently active tab — switching tabs first and saving does not save the tab you left.
- Tell: an unsaved tab shows a dot (●) instead of an "x" on its close button.
- Safer habit given how often this tripped things up: use `File > Save All` (`Cmd+Option+S`) to save every open tab at once, rather than relying on saving one-by-one.
