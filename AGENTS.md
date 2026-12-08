---
description: Git branching workflow for Shaurya Rawat's portfolio repository
---

# Git Branching Workflow

1. **Always make all code edits, commits, and pushes on the `dev` branch only.**
2. **Never commit directly to `production` (or `main`) and never merge/push to `production` without explicit user confirmation.**
3. **Release flow**: Only after the user explicitly confirms that the changes on `dev` are approved, merge `dev` into `production`, push `production` to `origin/production`, and switch back to `dev`.
