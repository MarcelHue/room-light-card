# room-light-card

Lovelace card (Lit, bundled with esbuild) that replaces hue-like-light-card on the SommerLab "Übersicht" dashboard.

## Git

- Agents may commit and push on their own (granted 19.12.2026). Work on `main`.
- Release: bump `version` in `package.json` and `CARD_VERSION` in `src/const.js`, `npm run build`,
  then `gh release create vX.Y.Z dist/room-light-card.js`.

## Live testing

- Installed on the SommerLab HA through the core integration `marketplace` (successor of HACS) from the GitHub
  releases: `/config/www/community/room-light-card/`.
- `npm run deploy` builds and overwrites that copy over `ssh ha` (plus the `.gz`) and bumps `?v=` of the Lovelace
  resource (WebSocket via `scripts/ha_ws.py` with the SSH add-on's Supervisor token). No release needed for testing;
  release when a state is final, then update in the Marketplace.

## Checks before finishing (output must be empty / green)

- `eslint .`
- `npm test`
- `npm run build`
