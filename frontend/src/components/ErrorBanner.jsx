import React from 'react';

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div style={styles.wrap}>
      <span>{message}</span>
      <button onClick={onDismiss} style={styles.close} aria-label="Dismiss error">
        ×
      </button>
    </div>
  );
}

const styles = {
  wrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    background: 'rgba(242, 102, 102, 0.12)',
    color: 'var(--danger)',
    border: '1px solid rgba(242, 102, 102, 0.35)',
    borderRadius: 10,
    padding: '8px 14px',
    fontSize: 13,
    margin: '10px 20px 0',
  },
  close: {
    background: 'none',
    border: 'none',
    color: 'inherit',
    fontSize: 16,
    cursor: 'pointer',
    lineHeight: 1,
  },
};
