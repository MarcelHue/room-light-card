import { css } from 'lit';

export const editorStyles = css`
  .found {
    margin-top: 24px;
  }

  .found-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--secondary-text-color);
  }

  .found-header button {
    flex: none;
    padding: 8px 14px;
    border: 1px solid var(--primary-color);
    border-radius: 18px;
    background: none;
    color: var(--primary-color);
    font: inherit;
    cursor: pointer;
  }

  h4 {
    margin: 16px 0 4px;
  }

  .empty {
    margin: 0;
    color: var(--secondary-text-color);
  }

  .check {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 10px;
    align-items: center;
    padding: 6px 0;
    cursor: pointer;
  }

  .check input {
    grid-row: 1 / span 2;
    width: 20px;
    height: 20px;
    accent-color: var(--primary-color);
  }

  .check-id {
    font-size: 0.8em;
    color: var(--secondary-text-color);
  }

  .check.excluded .check-name {
    text-decoration: line-through;
    color: var(--secondary-text-color);
  }
`;
