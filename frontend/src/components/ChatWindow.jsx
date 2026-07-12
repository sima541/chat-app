import React from 'react';
import Sidebar from './Sidebar.jsx';
import MessageList from './MessageList.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import MessageInput from './MessageInput.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { useChat } from '../hooks/useChat.js';

export default function ChatWindow({ username, onLogout }) {
  const {
    messages,
    onlineUsers,
    typingUsers,
    connectionStatus,
    error,
    clearError,
    sendMessage,
    notifyTyping,
    notifyStoppedTyping,
  } = useChat(username);

  return (
    <div style={styles.wrap}>
      <Sidebar
        username={username}
        onlineUsers={onlineUsers}
        connectionStatus={connectionStatus}
        onLogout={onLogout}
      />
      <main style={styles.main}>
        <ErrorBanner message={error} onDismiss={clearError} />
        <MessageList messages={messages} currentUsername={username} />
        <TypingIndicator typingUsers={typingUsers} />
        <MessageInput
          onSend={sendMessage}
          onTyping={notifyTyping}
          onStopTyping={notifyStoppedTyping}
          disabled={connectionStatus !== 'connected'}
        />
      </main>
    </div>
  );
}

const styles = {
  wrap: {
    display: 'flex',
    height: '100%',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
};
