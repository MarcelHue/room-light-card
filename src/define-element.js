/**
 * Registers a custom element once. If the bundle is loaded twice (e.g. an old and a new resource URL during an
 * update), a second customElements.define would throw and break the whole dashboard.
 */
export function defineElement(name, elementClass) {
  if (!customElements.get(name)) {
    customElements.define(name, elementClass);
  }
}
