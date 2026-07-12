import React, { useState } from 'react';
import LoginScreen from './components/LoginScreen.jsx';
import ChatWindow from './components/ChatWindow.jsx';

const STORAGE_KEY = 'chat-app:username';

export default function App() {
  const [username, setUsername] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  function handleLogin(name) {
    setUsername(name);
    try {
      sessionStorage.setItem(STORAGE_KEY, name);
    } catch {
      // sessionStorage unavailable (e.g. private mode) — app still works,
      // the user just re-enters their name after a full refresh.
    }
  }

  function handleLogout() {
    setUsername('');
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  return username ? (
    <ChatWindow username={username} onLogout={handleLogout} />
  ) : (
    <LoginScreen onLogin={handleLogin} />
  );
}
