/**
 * Tracks which usernames currently have at least one open socket connection.
 * A Map<username, Set<socketId>> is used because the same user could have
 * more than one tab/device open — they should only show "offline" once
 * every one of their sockets has disconnected.
 */
class PresenceTracker {
  constructor() {
    this.usersToSockets = new Map();
  }

  addConnection(username, socketId) {
    if (!this.usersToSockets.has(username)) {
      this.usersToSockets.set(username, new Set());
    }
    this.usersToSockets.get(username).add(socketId);
    return this.usersToSockets.get(username).size === 1; // true = just came online
  }

  removeConnection(username, socketId) {
    const sockets = this.usersToSockets.get(username);
    if (!sockets) return false;
    sockets.delete(socketId);
    if (sockets.size === 0) {
      this.usersToSockets.delete(username);
      return true; // true = just went offline
    }
    return false;
  }

  getOnlineUsers() {
    return Array.from(this.usersToSockets.keys());
  }

  isOnline(username) {
    return this.usersToSockets.has(username);
  }
}

module.exports = new PresenceTracker();
