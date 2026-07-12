import React from 'react';

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function initials(name) {
  return name?.slice(0, 2).toUpperCase() || '?';
}

export default function MessageBubble({ message, isOwn, showAuthor }) {
  return (
    <div style={{ ...styles.row, justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
      {!isOwn && (
        <div style={styles.avatar} aria-hidden="true">
          {initials(message.username)}
        </div>
      )}
      <div style={{ maxWidth: '70%' }}>
        {!isOwn && showAuthor && <div style={styles.author}>{message.username}</div>}
        <div
          style={{
            ...styles.bubble,
            ...(isOwn ? styles.bubbleOwn : styles.bubbleOther),
          }}
        >
          <span style={styles.text}>{message.text}</span>
        </div>
        <div style={{ ...styles.meta, justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
          <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
          {isOwn && message.status && <span style={styles.status}>· {message.status}</span>}
        </div>
      </div>
    </div>
  );
}

const styles = {
  row: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-end',
    padding: '4px 4px',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'var(--panel-2)',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--text-dim)',
    flexShrink: 0,
  },
  author: {
    fontSize: 12,
    color: 'var(--text-dim)',
    marginBottom: 4,
    marginLeft: 4,
  },
  bubble: {
    padding: '10px 14px',
    borderRadius: 16,
    wordBreak: 'break-word',
    lineHeight: 1.45,
    fontSize: 14.5,
  },
  bubbleOwn: {
    background: 'var(--accent)',
    color: '#0d1220',
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    background: 'var(--panel-2)',
    border: '1px solid var(--border)',
    borderBottomLeftRadius: 4,
  },
  text: {
    whiteSpace: 'pre-wrap',
  },
  meta: {
    display: 'flex',
    gap: 4,
    fontFamily: 'var(--font-mono)',
    fontSize: 10.5,
    color: 'var(--text-dim)',
    marginTop: 4,
    padding: '0 4px',
  },
  status: {
    textTransform: 'capitalize',
  },
};
