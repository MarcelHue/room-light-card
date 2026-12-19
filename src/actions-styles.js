import { css } from 'lit';

export const actionsStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 8px;
  }

  .tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-height: 72px;
    padding: 10px 6px;
    border: 2px solid transparent;
    border-radius: 12px;
    background: var(--secondary-background-color);
    font-size: 0.9em;
    text-align: center;
    transition: background 0.2s, border-color 0.2s;
  }

  .tile.flashed {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }

  .tile.running,
  .tile.open {
    border-color: var(--primary-color);
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    background: var(--secondary-background-color);
  }

  .panel-title {
    font-weight: 500;
  }

  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .options button {
    flex: 1 1 120px;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--primary-color);
    border-radius: 22px;
    background: none;
  }

  .mode {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mode-title {
    font-size: 0.9em;
    color: var(--secondary-text-color);
  }

  .mode .options button {
    flex: 0 1 auto;
    min-height: 40px;
  }

  .options button.selected,
  .options button.run {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
`;
