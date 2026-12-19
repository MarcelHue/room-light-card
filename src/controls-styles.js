import { css } from 'lit';

/** Large sliders with a colored track: easy to hit on the wall tablet and on phones. */
export const controlsStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .mode-switch {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--secondary-background-color);
  }

  .mode-switch button {
    min-height: 40px;
    border: none;
    border-radius: 9px;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .mode-switch button.selected {
    background: var(--card-background-color);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }

  .slider {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .slider-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.9em;
    color: var(--secondary-text-color);
  }

  input[type='range'] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 36px;
    margin: 0;
    border-radius: 18px;
    outline: none;
    cursor: pointer;
    touch-action: pan-y;
  }

  input[type='range']::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 30px;
    height: 30px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: transparent;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
  }

  input[type='range']::-moz-range-thumb {
    width: 24px;
    height: 24px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: transparent;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
  }

  .track-brightness {
    background: linear-gradient(to right, #222, #fff3d6);
  }

  .track-kelvin {
    background: linear-gradient(to right, #ff9a2e, #ffd9a8, #fff, #cfe2ff);
  }

  .track-hue {
    background: linear-gradient(
      to right,
      hsl(0, 100%, 50%),
      hsl(60, 100%, 50%),
      hsl(120, 100%, 50%),
      hsl(180, 100%, 50%),
      hsl(240, 100%, 50%),
      hsl(300, 100%, 50%),
      hsl(360, 100%, 50%)
    );
  }

  .track-saturation {
    background: linear-gradient(to right, #fff, hsl(var(--hue), 100%, 50%));
  }
`;
