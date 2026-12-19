# room-light-card

Lovelace card (Lit, bundled with esbuild) that replaces hue-like-light-card on the SommerLab "Übersicht" dashboard.

## Git

- Agents may commit and push on their own (granted 19.12.2026). Work on `main`.
- Release for HACS: bump `version` in `package.json` and `CARD_VERSION` in `src/const.js`, `npm run build`,
  then `gh release create vX.Y.Z dist/room-light-card.js`.

## Live testing

- `npm run deploy` builds, copies the bundle to `/config/www/room-light-card/` over `ssh ha` and bumps `?v=` of the
  Lovelace resource (WebSocket via `scripts/ha_ws.py` with the SSH add-on's Supervisor token). No release needed.
- HACS is not installed on the SommerLab HA; the card is loaded from `/local/room-light-card/`.
- Comparison tab: dashboard "Übersicht", view `licht-vergleich` (old hue-like stack left, new cards right).

## Checks before finishing (output must be empty / green)

- `eslint .`
- `npm test`
- `npm run build`
