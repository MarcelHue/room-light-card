import { css } from 'lit';

export const cardStyles = css`
  ha-card {
    position: relative;
    height: 100%;
    min-height: 96px;
    overflow: hidden;
    transition: background 0.4s;
  }

  ha-card.on {
    color: #fff;
    --ha-card-text: #fff;
  }

  ha-card.on.bright {
    color: #1a1a1a;
  }

  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  .body {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    column-gap: 12px;
    align-content: center;
    width: 100%;
    height: 100%;
    min-height: 96px;
    padding: 12px 76px 12px 16px;
    border: none;
    background: none;
    text-align: left;
  }

  .icon {
    grid-row: 1 / span 2;
    align-self: center;
    --mdc-icon-size: 32px;
  }

  .title {
    font-size: 1.2em;
    font-weight: 500;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .summary {
    font-size: 0.9em;
    opacity: 0.85;
  }

  .power {
    position: absolute;
    top: 50%;
    right: 16px;
    width: 52px;
    height: 32px;
    margin-top: -16px;
    border: none;
    border-radius: 16px;
    background: var(--disabled-color, #666);
    transition: background 0.2s;
  }

  .power.on {
    background: rgba(255, 255, 255, 0.45);
  }

  .bright .power.on {
    background: rgba(0, 0, 0, 0.35);
  }

  .knob {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    transition: left 0.2s;
  }

  .power.on .knob {
    left: 24px;
  }
`;
