import React, { useState } from 'react';

export default function LoginScreen({ onLogin }) {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  const trimmed = value.trim();
  const isValid = trimmed.length >= 2 && trimmed.length <= 24;

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onLogin(trimmed);
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.badge}>●</div>
        <h1 style={styles.title}>Enter the room</h1>
        <p style={styles.subtitle}>
          Pick a display name to join the conversation. No password needed.
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="username" style={styles.label}>Display name</label>
          <input
            id="username"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. alice"
            maxLength={24}
            style={styles.input}
          />
          {touched && !isValid && (
            <span style={styles.errorText}>
              Use 2–24 characters.
            </span>
          )}
          <button type="submit" style={{ ...styles.button, opacity: isValid ? 1 : 0.5 }}>
            Join chat
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    background: 'var(--panel)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '32px 28px',
  },
  badge: {
    color: 'var(--accent)',
    fontSize: 12,
    marginBottom: 12,
  },
  title: {
    margin: '0 0 8px',
    fontSize: 24,
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  subtitle: {
    margin: '0 0 24px',
    color: 'var(--text-dim)',
    fontSize: 14,
    lineHeight: 1.5,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 12,
    color: 'var(--text-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  input: {
    background: 'var(--panel-2)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '12px 14px',
    color: 'var(--text)',
    fontSize: 15,
  },
  errorText: {
    color: 'var(--danger)',
    fontSize: 12,
  },
  button: {
    marginTop: 12,
    background: 'var(--accent)',
    color: '#0d1220',
    border: 'none',
    borderRadius: 10,
    padding: '12px 14px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
};
