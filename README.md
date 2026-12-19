# Room Light Card

Lovelace card for the lights and scenes of one room in Home Assistant.

- Tile with the colors of the lamps that are on, a summary and a main switch.
- Tap opens a popup: scenes as tiles, every light on its own row. Lights are never merged by color.
- Light groups are marked and expand to their members.
- Sliders instead of a color wheel: brightness, white/color switch, color temperature, hue, saturation.
  Each light shows only the controls it supports.
- Lights and scenes are collected automatically from an area, a light group, or both.
  The UI editor lists what was found; untick anything you don't want (stored as `exclude`).
  Switches (e.g. sockets with a lamp) can be added by hand (`include`).

## Installation

HACS → Custom repositories → this repository, category "Dashboard". Then add the card in the dashboard editor
("Room Light Card").

## Configuration

Everything is editable in the UI editor. YAML equivalent:

```yaml
type: custom:room-light-card
area: wohnzimmer               # area id
group: light.wohnzimmer_alle   # optional main switch
source: both                   # area | group | both (default: area if set, else group)
exclude:
  - scene.wohnzimmer_putzen
include:
  - switch.wohnzimmer_steckdose_lampe
```

## Development

```
npm install
npm run build   # dist/room-light-card.js
npm run lint
npm test
```
