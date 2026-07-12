import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../services/socket';
import { fetchHistory, login } from '../services/api';

export function useChat(username) {
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [connectionStatus, setConnectionStatus] = useState('connecting'); // connecting | connected | disconnected
  const [error, setError] = useState(null);

  // Track message ids we've already appended so a REST send + the
  // subsequent socket broadcast don't render the same message twice.
  const seenMessageIds = useRef(new Set());

  const addMessage = useCallback((msg) => {
    if (seenMessageIds.current.has(msg.id)) return;
    seenMessageIds.current.add(msg.id);
    setMessages((prev) => [...prev, msg]);
  }, []);

  // 1. Load prior chat history over REST so refreshing the page shows past messages.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchHistory();
        if (cancelled) return;
        data.messages.forEach((m) => seenMessageIds.current.add(m.id));
        setMessages(data.messages);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Log in (dummy auth) then open the socket connection and wire listeners.
  useEffect(() => {
    if (!username) return;
    let cancelled = false;

    (async () => {
      try {
        await login(username);
      } catch (err) {
        if (!cancelled) setError(err.message);
        return;
      }
      if (cancelled) return;

      socket.connect();

      socket.on('connect', () => {
        setConnectionStatus('connected');
        setError(null);
        socket.emit('join', username, (ack) => {
          if (!ack?.ok) setError(ack?.error || 'Failed to join chat');
        });
      });

      socket.on('disconnect', () => setConnectionStatus('disconnected'));
      socket.on('connect_error', () => {
        setConnectionStatus('disconnected');
        setError('Unable to connect to the chat server. Retrying…');
      });

      socket.on('message:new', addMessage);

      socket.on('presence:list', (users) => setOnlineUsers(users));
      socket.on('presence:update', ({ username: u, status }) => {
        setOnlineUsers((prev) => {
          const set = new Set(prev);
          if (status === 'online') set.add(u);
          else set.delete(u);
          return Array.from(set);
        });
      });

      socket.on('typing:update', ({ username: u, isTyping }) => {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          if (isTyping) next.add(u);
          else next.delete(u);
          return next;
        });
      });
    })();

    return () => {
      cancelled = true;
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('message:new', addMessage);
      socket.off('presence:list');
      socket.off('presence:update');
      socket.off('typing:update');
      socket.disconnect();
    };
  }, [username, addMessage]);

  const sendMessage = useCallback(
    (text) => {
      return new Promise((resolve, reject) => {
        if (!text.trim()) return resolve();
        if (connectionStatus !== 'connected') {
          setError('Not connected — message was not sent.');
          return reject(new Error('Not connected'));
        }
        socket.emit('message:send', { text }, (ack) => {
          if (!ack?.ok) {
            setError(ack?.error || 'Failed to send message');
            reject(new Error(ack?.error || 'Failed to send message'));
          } else {
            resolve(ack);
          }
        });
      });
    },
    [connectionStatus]
  );

  const notifyTyping = useCallback(() => socket.emit('typing:start'), []);
  const notifyStoppedTyping = useCallback(() => socket.emit('typing:stop'), []);

  return {
    messages,
    onlineUsers,
    typingUsers: Array.from(typingUsers).filter((u) => u !== username),
    connectionStatus,
    error,
    clearError: () => setError(null),
    sendMessage,
    notifyTyping,
    notifyStoppedTyping,
  };
}
