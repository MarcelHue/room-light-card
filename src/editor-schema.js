import { Source } from './const.js';

/** Entities that may be added by hand: sockets with a lamp, scripts, modes and on/off helpers. */
const INCLUDE_DOMAINS = ['light', 'switch', 'script', 'input_select', 'select', 'input_boolean'];

/** ha-form schema of the card editor; the exclude list has its own checklist below the form. */
export const FORM_SCHEMA = [
  { name: 'area', selector: { area: {} } },
  { name: 'group', selector: { entity: { filter: { domain: 'light' } } } },
  {
    name: 'source',
    selector: {
      select: {
        mode: 'dropdown',
        options: [
          { value: Source.AREA, label: 'Lichter des Bereichs' },
          { value: Source.GROUP, label: 'Mitglieder der Gruppe' },
          { value: Source.BOTH, label: 'Bereich und Gruppe' },
        ],
      },
    },
  },
  {
    type: 'grid',
    name: '',
    schema: [
      { name: 'name', selector: { text: {} } },
      { name: 'icon', selector: { icon: {} } },
    ],
  },
  { name: 'show_switch', selector: { boolean: {} } },
  {
    name: 'include',
    selector: {
      entity: { multiple: true, filter: { domain: INCLUDE_DOMAINS } },
    },
  },
];

export const FORM_LABELS = {
  area: { label: 'Bereich', helper: 'Lichter und Szenen dieses Bereichs werden automatisch übernommen.' },
  group: { label: 'Lichtgruppe', helper: 'Hauptschalter der Karte; je nach Quelle liefert sie auch die Lichter.' },
  source: { label: 'Lichter holen aus', helper: 'Ohne Angabe: Bereich, falls gesetzt, sonst Gruppe.' },
  name: { label: 'Name (optional)' },
  icon: { label: 'Symbol (optional)' },
  show_switch: { label: 'Schalter auf der Kachel', helper: 'Aus: Antippen der Kachel öffnet nur das Popup.' },
  include: {
    label: 'Zusätzlich anzeigen',
    helper: 'Steckdosen mit Lampe, Skripte, Modi (Auswahlen) oder Merker (An/Aus-Helfer); '
      + 'Skripte und Modi des Bereichs kommen von selbst.',
  },
};
