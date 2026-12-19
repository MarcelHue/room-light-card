import { css } from 'lit';

export const dialogStyles = css`
  dialog {
    width: min(560px, calc(100vw - 24px));
    max-height: calc(100vh - 48px);
    padding: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    border: none;
    border-radius: 16px;
    background: rgb(23, 23, 23);
    color: var(--primary-text-color);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  }

  dialog::backdrop {
    background: rgba(0, 0, 0, 0.55);
  }

  /* Full screen on phones: more room for sliders, nothing to aim at around the edges. */
  @media (max-width: 600px) {
    dialog {
      width: 100vw;
      max-width: 100vw;
      height: 100%;
      max-height: 100%;
      border-radius: 0;
    }
  }

  /* Same idea as hue-like-light-card: the room gradient at 25 % behind the content, gone after 70 %. */
  .tint {
    position: absolute;
    inset: 0;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(rgba(255, 255, 255, 0.25) 0%, transparent 70%);
    mask-image: linear-gradient(rgba(255, 255, 255, 0.25) 0%, transparent 70%);
  }

  .content {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 72px;
    padding: 0 16px 0 8px;
    color: #fff;
  }

  header.off {
    background: rgb(102, 102, 102);
    color: rgba(255, 255, 255, 0.85);
  }

  header.bright {
    color: rgba(0, 0, 0, 0.7);
  }

  h2 {
    flex: 1;
    margin: 0;
    font-size: 1.4em;
    font-weight: 500;
  }

  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  .all {
    min-height: 40px;
    padding: 0 16px;
    border: none;
    border-radius: 20px;
    background: rgba(0, 0, 0, 0.25);
  }

  .bright .all {
    background: rgba(255, 255, 255, 0.45);
  }

  .close {
    display: flex;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: none;
  }

  .scenes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 8px;
  }

  .scene {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-height: 72px;
    padding: 10px 6px;
    border: none;
    border-radius: 12px;
    background: var(--secondary-background-color);
    font-size: 0.9em;
    text-align: center;
    transition: background 0.2s;
  }

  .scene.activated {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }

  .lights {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--divider-color);
    padding-top: 8px;
  }
`;
