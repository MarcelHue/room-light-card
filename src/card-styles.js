import { css } from 'lit';

/** Sizes and colors match hue-like-light-card, so both tiles look alike side by side. */
export const cardStyles = css`
  ha-card {
    position: relative;
    height: 100%;
    min-height: 80px;
    overflow: hidden;
    border: none;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.85);
    transition: background 0.4s, box-shadow 0.4s;
  }

  ha-card.off {
    background: rgb(102, 102, 102);
  }

  ha-card.on {
    color: #fff;
  }

  ha-card.on.bright {
    color: rgba(0, 0, 0, 0.7);
  }

  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  .body {
    display: grid;
    grid-template-columns: 70px 1fr;
    grid-template-rows: auto auto;
    /* hue-like-light-card keeps its text in the top 46 px, the space below is reserved for its slider. */
    align-content: start;
    width: 100%;
    height: 100%;
    min-height: 80px;
    padding: 11px 16px 0 0;
    border: none;
    background: none;
    text-align: left;
  }

  .body.with-switch {
    padding-right: 80px;
  }

  .icon {
    grid-row: 1 / span 2;
    justify-self: center;
    align-self: center;
    --mdc-icon-size: 34px;
  }

  .title {
    font-size: 18px;
    font-weight: 500;
    line-height: 22px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .summary {
    font-size: 13px;
    line-height: 15px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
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
    background: rgba(0, 0, 0, 0.25);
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
