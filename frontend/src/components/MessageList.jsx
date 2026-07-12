import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';

export default function MessageList({ messages, currentUsername }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={styles.emptyTitle}>No messages yet</p>
        <p style={styles.emptySubtitle}>Say something to start the conversation.</p>
      </div>
    );
  }

  return (
    <div style={styles.list}>
      {messages.map((message, i) => {
        const prev = messages[i - 1];
        const showAuthor = !prev || prev.username !== message.username;
        return (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.username === currentUsername}
            showAuthor={showAuthor}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

const styles = {
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  empty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-dim)',
    textAlign: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--text)',
    margin: '0 0 4px',
  },
  emptySubtitle: {
    fontSize: 13,
    margin: 0,
  },
};
