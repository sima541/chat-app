import React from 'react';

export default function TypingIndicator({ typingUsers }) {
  if (!typingUsers || typingUsers.length === 0) return <div style={{ height: 22 }} />;

  const label =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing`
      : typingUsers.length === 2
      ? `${typingUsers[0]} and ${typingUsers[1]} are typing`
      : `${typingUsers.length} people are typing`;

  return (
    <div style={styles.wrap}>
      <span style={styles.dots}>
        <i style={{ ...styles.dot, animationDelay: '0ms' }} />
        <i style={{ ...styles.dot, animationDelay: '150ms' }} />
        <i style={{ ...styles.dot, animationDelay: '300ms' }} />
      </span>
      {label}
      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-3px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  wrap: {
    height: 22,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 12,
    color: 'var(--text-dim)',
    padding: '0 20px',
  },
  dots: {
    display: 'inline-flex',
    gap: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: '50%',
    background: 'var(--accent)',
    animation: 'typingBounce 1s infinite',
  },
};
