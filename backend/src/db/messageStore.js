const db = require('./index');

/**
 * All direct SQL for messages/users lives here. Routes and socket handlers
 * only ever call these functions, never touch `db` directly — keeps the
 * persistence layer swappable (e.g. Mongo instead of SQLite) later.
 */

const insertMessageStmt = db.prepare(`
  INSERT INTO messages (id, username, text, created_at, status)
  VALUES (@id, @username, @text, @created_at, @status)
`);

const getHistoryStmt = db.prepare(`
  SELECT id, username, text, created_at AS createdAt, status
  FROM messages
  ORDER BY created_at ASC
  LIMIT ?
`);

const updateStatusStmt = db.prepare(`
  UPDATE messages SET status = ? WHERE id = ?
`);

const upsertUserStmt = db.prepare(`
  INSERT INTO users (username, created_at)
  VALUES (?, ?)
  ON CONFLICT(username) DO NOTHING
`);

function saveMessage(message) {
  insertMessageStmt.run(message);
  return message;
}

function getHistory(limit = 200) {
  return getHistoryStmt.all(limit);
}

function updateMessageStatus(id, status) {
  updateStatusStmt.run(status, id);
}

function registerUser(username) {
  upsertUserStmt.run(username, new Date().toISOString());
}

module.exports = {
  saveMessage,
  getHistory,
  updateMessageStatus,
  registerUser,
};
