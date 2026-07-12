const express = require('express');
const { v4: uuidv4 } = require('uuid');
const messageStore = require('../db/messageStore');

module.exports = function createMessagesRouter(io) {
  const router = express.Router();

  // GET /api/messages?limit=200
  // Fetch chat history (used on initial load / refresh, real-time updates
  // come from Socket.io afterwards).
  router.get('/', (req, res, next) => {
    try {
      const limit = Math.min(Number(req.query.limit) || 200, 500);
      const messages = messageStore.getHistory(limit);
      res.json({ ok: true, messages });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/messages
  // Send a message over plain REST. Included per the brief's "Send messages"
  // REST API requirement. Socket.io is still the primary real-time path
  // (see socketHandler.js) — this route also broadcasts via `io` so a
  // message sent through REST still reaches every connected client instantly.
  router.post('/', (req, res, next) => {
    try {
      const { username, text } = req.body || {};

      if (!username || typeof username !== 'string' || !username.trim()) {
        return res.status(400).json({ ok: false, error: 'username is required' });
      }
      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ ok: false, error: 'text is required' });
      }
      if (text.length > 2000) {
        return res.status(400).json({ ok: false, error: 'text exceeds 2000 characters' });
      }

      const message = {
        id: uuidv4(),
        username: username.trim().slice(0, 32),
        text: text.trim(),
        created_at: new Date().toISOString(),
        status: 'delivered',
      };

      messageStore.saveMessage(message);

      const payload = {
        id: message.id,
        username: message.username,
        text: message.text,
        createdAt: message.created_at,
        status: message.status,
      };

      io.emit('message:new', payload);

      res.status(201).json({ ok: true, message: payload });
    } catch (err) {
      next(err);
    }
  });

  return router;
};
