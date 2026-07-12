const { v4: uuidv4 } = require('uuid');
const messageStore = require('../db/messageStore');
const presence = require('./presence');

// Small in-memory debounce so a burst of "typing" keystrokes doesn't spam
// every client — we just track a timeout per username per room.
const typingTimeouts = new Map();

function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    // The client must send `join` right after connecting with the username
    // chosen on the login screen. This is intentionally "dummy auth" —
    // no password, per the assignment brief.
    socket.on('join', (username, ack) => {
      try {
        if (!username || typeof username !== 'string' || !username.trim()) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Username is required' });
          return;
        }
        const cleanUsername = username.trim().slice(0, 32);
        socket.data.username = cleanUsername;

        messageStore.registerUser(cleanUsername);
        const justCameOnline = presence.addConnection(cleanUsername, socket.id);

        if (justCameOnline) {
          io.emit('presence:update', { username: cleanUsername, status: 'online' });
        }
        // Send the full online list to the user who just joined
        socket.emit('presence:list', presence.getOnlineUsers());

        if (typeof ack === 'function') ack({ ok: true, username: cleanUsername });
      } catch (err) {
        console.error('Error handling join event:', err);
        if (typeof ack === 'function') ack({ ok: false, error: 'Server error while joining' });
      }
    });

    // Client sends a new chat message
    socket.on('message:send', (payload, ack) => {
      try {
        const username = socket.data.username;
        if (!username) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Not joined yet' });
          return;
        }
        const text = (payload && payload.text ? String(payload.text) : '').trim();
        if (!text) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Message text is required' });
          return;
        }
        if (text.length > 2000) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Message too long (max 2000 chars)' });
          return;
        }

        const message = {
          id: uuidv4(),
          username,
          text,
          created_at: new Date().toISOString(),
          status: 'delivered',
        };

        messageStore.saveMessage(message);

        // Broadcast to everyone, including the sender, so all clients render
        // from a single source of truth instead of locally echoing.
        io.emit('message:new', {
          id: message.id,
          username: message.username,
          text: message.text,
          createdAt: message.created_at,
          status: message.status,
        });

        if (typeof ack === 'function') ack({ ok: true, id: message.id });
      } catch (err) {
        console.error('Error handling message:send event:', err);
        if (typeof ack === 'function') ack({ ok: false, error: 'Server error while sending message' });
      }
    });

    // Typing indicator: broadcast to everyone except the typist
    socket.on('typing:start', () => {
      const username = socket.data.username;
      if (!username) return;
      socket.broadcast.emit('typing:update', { username, isTyping: true });

      const key = username;
      clearTimeout(typingTimeouts.get(key));
      const timeout = setTimeout(() => {
        socket.broadcast.emit('typing:update', { username, isTyping: false });
        typingTimeouts.delete(key);
      }, 3000);
      typingTimeouts.set(key, timeout);
    });

    socket.on('typing:stop', () => {
      const username = socket.data.username;
      if (!username) return;
      clearTimeout(typingTimeouts.get(username));
      typingTimeouts.delete(username);
      socket.broadcast.emit('typing:update', { username, isTyping: false });
    });

    socket.on('disconnect', () => {
      try {
        const username = socket.data.username;
        if (!username) return;
        const justWentOffline = presence.removeConnection(username, socket.id);
        if (justWentOffline) {
          io.emit('presence:update', { username, status: 'offline' });
        }
      } catch (err) {
        console.error('Error handling disconnect event:', err);
      }
    });

    socket.on('error', (err) => {
      console.error('Socket error:', err);
    });
  });
}

module.exports = registerSocketHandlers;
