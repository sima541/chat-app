require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const createMessagesRouter = require('./routes/messages');
const createUsersRouter = require('./routes/users');
const registerSocketHandlers = require('./socket/socketHandler');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim());

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'chat-app-backend', time: new Date().toISOString() });
});

app.use('/api/messages', createMessagesRouter(io));
app.use('/api/users', createUsersRouter());

app.use(notFoundHandler);
app.use(errorHandler);

registerSocketHandlers(io);

httpServer.listen(PORT, () => {
  console.log(`Chat backend listening on port ${PORT}`);
  console.log(`Allowed client origin(s): ${CLIENT_ORIGIN.join(', ')}`);
});

// Guard rails so the process doesn't die silently on unexpected errors
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});
