import React from 'react';

export default function Sidebar({ username, onlineUsers, connectionStatus, onLogout }) {
  return (
    <aside style={styles.wrap}>
      <div>
        <div style={styles.logo}>◆ Realtime Chat</div>

        <div style={styles.you}>
          <div style={styles.avatar}>{username.slice(0, 2).toUpperCase()}</div>
          <div>
            <div style={styles.youName}>{username}</div>
            <div style={styles.youStatus}>
              <span
                style={{
                  ...styles.statusDot,
                  background: connectionStatus === 'connected' ? 'var(--online)' : 'var(--danger)',
                }}
              />
              {connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'connecting' ? 'Connecting…' : 'Disconnected'}
            </div>
          </div>
        </div>

        <div style={styles.sectionLabel}>Online — {onlineUsers.length}</div>
        <ul style={styles.userList}>
          {onlineUsers.map((u) => (
            <li key={u} style={styles.userItem}>
              <span style={styles.onlineDot} />
              {u}
              {u === username && <span style={styles.youTag}>you</span>}
            </li>
          ))}
          {onlineUsers.length === 0 && <li style={styles.emptyUsers}>Nobody else is here yet</li>}
        </ul>
      </div>

      <button onClick={onLogout} style={styles.logout}>
        Leave chat
      </button>
    </aside>
  );
}

const styles = {
  wrap: {
    width: 240,
    flexShrink: 0,
    background: 'var(--panel)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '20px 16px',
  },
  logo: {
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '-0.01em',
    color: 'var(--accent)',
    marginBottom: 24,
  },
  you: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
    padding: '10px',
    background: 'var(--panel-2)',
    borderRadius: 12,
    border: '1px solid var(--border)',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 700,
  },
  youName: {
    fontSize: 13.5,
    fontWeight: 600,
  },
  youStatus: {
    fontSize: 11,
    color: 'var(--text-dim)',
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    display: 'inline-block',
  },
  sectionLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-dim)',
    marginBottom: 10,
  },
  userList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  userItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13.5,
    padding: '6px 8px',
    borderRadius: 8,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    background: 'var(--online)',
    flexShrink: 0,
  },
  youTag: {
    marginLeft: 'auto',
    fontSize: 10,
    color: 'var(--text-dim)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '1px 6px',
  },
  emptyUsers: {
    fontSize: 12.5,
    color: 'var(--text-dim)',
    padding: '6px 8px',
  },
  logout: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--text-dim)',
    borderRadius: 10,
    padding: '10px',
    fontSize: 13,
    cursor: 'pointer',
  },
};
