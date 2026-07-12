const express = require('express');
const messageStore = require('../db/messageStore');
const presence = require('../socket/presence');

module.exports = function createUsersRouter() {
  const router = express.Router();

  // POST /api/users/login
  // Dummy, password-less "login" — just registers the username so it shows
  // up in chat history / presence. Real auth is out of scope per the brief.
  router.post('/login', (req, res, next) => {
    try {
      const { username } = req.body || {};
      if (!username || typeof username !== 'string' || !username.trim()) {
        return res.status(400).json({ ok: false, error: 'username is required' });
      }
      const cleanUsername = username.trim().slice(0, 32);
      messageStore.registerUser(cleanUsername);
      res.json({ ok: true, username: cleanUsername });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/users/online
  router.get('/online', (req, res, next) => {
    try {
      res.json({ ok: true, users: presence.getOnlineUsers() });
    } catch (err) {
      next(err);
    }
  });

  return router;
};
