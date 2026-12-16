---
title: "Environment limits"
date: 2026-12-10
tags: [log, environment]
---

# Environment limits

- **Blocked sites** (don't work around them): huggingface, sportskeeda, comicbook, api.us.elevenlabs.io.
- **Working**: elevenlabsusercontent.com, storage.googleapis.com for audio downloads.
- **Git**: develop on branch `claude/christianity-videos-greek-mythology-style-fxzoak`, commit and push every change. No pull requests unless asked. Files over 100 MB can't be pushed.
- **`build/` is gitignored**; anything worth keeping goes in `scripts/`, `docs/`, `tools/`, `art/`, `p3d/`, `episodes/`, `audio/`, `videos/` or this vault.
- **Rendering** is CPU-only (Chromium SwiftShader): about 10 s per frame per worker; use `--workers 2`.
- **Obsidian**: the user's vault lives on their own computer, which isn't attached to the cloud session, so this vault is kept in the repo at `video-engine/scripture/vault/`. The user reads it in Obsidian on iPhone (vault "Animations"): deliver updates as a zip of `vault/` (without `.obsidian/`) to unzip into that folder.
- **The cloud container stops a few minutes after a turn ends unless a background task is running** (found on OP11: six restarts, about 5 hours lost). For any long render keep a background wait running and start a new one each time it hits its 2-hour limit; `build/` survives a restart, the temp folder may not. `tools/render_resume.sh` restarts an unfinished render and `tools/jpgwatch.py` converts frames to JPEG as they land (the disk is tight).

Related: [voices and credits](../Pipeline/voices-and-credits.md), [render and encode](../Pipeline/render-and-encode.md)
