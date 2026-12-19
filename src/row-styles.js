import { css } from 'lit';

export const rowStyles = css`
  :host {
    display: block;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 56px;
    margin: 2px 0;
    padding-right: 8px;
    border-radius: 12px;
    transition: background 0.3s;
  }

  .row.unavailable {
    opacity: 0.5;
  }

  button {
    font: inherit;
    color: inherit;
  }

  .main {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 6px 4px;
    border: none;
    border-radius: 12px;
    background: none;
    text-align: left;
    cursor: pointer;
  }

  .main:disabled {
    cursor: default;
  }

  .icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--state-icon-color, var(--secondary-text-color));
    background: var(--secondary-background-color);
  }

  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .name {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .badge {
    flex: none;
    padding: 1px 8px;
    border-radius: 8px;
    font-size: 0.75em;
    font-weight: 500;
    color: var(--primary-color);
    border: 1px solid var(--primary-color);
  }

  .state {
    font-size: 0.85em;
    color: var(--secondary-text-color);
  }

  .chevron {
    margin-left: auto;
    color: var(--secondary-text-color);
    transition: transform 0.2s;
  }

  :host([expanded]) .chevron {
    transform: rotate(180deg);
  }

  .power {
    flex: none;
    position: relative;
    width: 52px;
    height: 32px;
    border: none;
    border-radius: 16px;
    background: var(--disabled-color, #666);
    cursor: pointer;
    transition: background 0.2s;
  }

  .power.on {
    background: var(--primary-color);
  }

  .power:disabled {
    cursor: default;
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

  .details {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 4px 4px 12px 56px;
  }

  .members {
    border-left: 2px solid var(--divider-color);
    padding-left: 8px;
  }

  :host([nested]) .details {
    padding-left: 52px;
  }
`;
