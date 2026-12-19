# room-light-card

Lovelace card (Lit, bundled with esbuild) that replaces hue-like-light-card on the SommerLab "Übersicht" dashboard.

## Git

- Agents may commit and push on their own (granted 19.12.2026). Work on `main`.
- Release for HACS: bump `version` in `package.json` and `CARD_VERSION` in `src/const.js`, `npm run build`,
  then `gh release create vX.Y.Z dist/room-light-card.js`.

## Checks before finishing (output must be empty / green)

- `eslint .`
- `npm test`
- `npm run build`
