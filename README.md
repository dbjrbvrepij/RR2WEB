# Royal Roll browser MVP

## What works in this milestone
- Opens and plays in Chrome as a responsive browser game.
- 2, 3 or 4 local players (pass-and-play on one device).
- Classic and Quick setup labels.
- Dice rolls, leaving base on six, token movement, captures, safe squares, six gives another turn, and win when all four tokens reach home.
- Match state is saved in browser local storage. Switching to another app, background tab suspension, refresh, or reopening the page should restore the saved match on the same browser/device.
- PWA manifest and service worker for install/offline shell.

## Important limitation
This is a playable local prototype, not online room-code multiplayer yet. Different phones cannot see the same match. For remote play, add authenticated accounts and a trusted real-time backend (Firebase/Cloud Run or equivalent). The server must own dice rolls, turn validation, timers, and match state. The browser cannot guarantee execution while backgrounded; this build persists state and restores it when Chrome resumes.

## Deploy
Publish the files at the repository root using GitHub Pages or another HTTPS static host. PWA install works only on HTTPS (or localhost).
