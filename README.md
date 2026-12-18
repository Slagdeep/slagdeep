# Slagdeep

A browser action RPG: descend 25 floors to the Heart Forge, find loot with rolled affixes, take skills from your items, and grow a passive tree.

**Play:** open `index.html` in a browser (no build step), or use the GitHub Pages link for this repo.

**Status:** alpha (v0.8.7). Saves are stored in your browser. Use Menu → Save and profile → Copy save to back yours up.

**Feedback:** please open an issue. In the game, Menu → Report a problem → Send on GitHub opens a new issue with your note and the game details already filled in.

## Layout
- `index.html` is the whole game in one file.
- `patches/` holds the feature modules that were applied to build it, in this order: crawl-items, monsters, tester, onboarding, v1, hud, qmark, icons, bosspass, fixes, polish, rename, brand, issues, balance2, stairs. `tools/` has the headless balance sim (Playwright). Each one has a `patch.py src dst`.
