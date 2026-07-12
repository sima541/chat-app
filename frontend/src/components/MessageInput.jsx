import React, { useRef, useState } from 'react';

export default function MessageInput({ onSend, onTyping, onStopTyping, disabled }) {
  const [value, setValue] = useState('');
  const typingTimeout = useRef(null);

  function handleChange(e) {
    setValue(e.target.value);
    onTyping();
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => onStopTyping(), 1500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    setValue('');
    clearTimeout(typingTimeout.current);
    onStopTyping();
    try {
      await onSend(text);
    } catch {
      // error surfaced via useChat's `error` state; restore text so it isn't lost
      setValue(text);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <textarea
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={disabled ? 'Reconnecting…' : 'Type a message'}
        rows={1}
        disabled={disabled}
        style={styles.textarea}
      />
      <button type="submit" disabled={disabled || !value.trim()} style={styles.button}>
        Send
      </button>
    </form>
  );
}

const styles = {
  form: {
    display: 'flex',
    gap: 10,
    padding: '14px 20px',
    borderTop: '1px solid var(--border)',
    background: 'var(--panel)',
  },
  textarea: {
    flex: 1,
    resize: 'none',
    maxHeight: 120,
    background: 'var(--panel-2)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '10px 14px',
    color: 'var(--text)',
    fontSize: 14.5,
    fontFamily: 'inherit',
    lineHeight: 1.4,
  },
  button: {
    background: 'var(--accent)',
    color: '#0d1220',
    border: 'none',
    borderRadius: 12,
    padding: '0 20px',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  },
};
