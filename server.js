const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.send('OK');
});

io.on('connection', (socket) => {
  const { room = 'love', name = 'Someone' } = socket.handshake.auth || {};

  socket.join(room);
  console.log(`${name} connected to room ${room}`);

  socket.to(room).emit('notification', {
    type: 'presence',
    text: `${name} has joined.`,
    timestamp: Date.now()
  });

  socket.on('send-message', (payload) => {
    socket.to(room).emit('messageSent', {
      from: name,
      message: payload.message,
      emoji: payload.emoji,
      timestamp: Date.now()
    });
    console.log(`${name} sent: ${payload.message}`);
  });

  socket.on('typing', () => {
    socket.to(room).emit('typing', {
      from: name,
      timestamp: Date.now()
    });
  });

  socket.on('disconnect', () => {
    console.log(`${name} disconnected from room ${room}`);
    socket.to(room).emit('notification', {
      type: 'presence',
      text: `${name} has left.`,
      timestamp: Date.now()
    });
  });
});

server.listen(PORT, () => {
  console.log(`Socket Love app listening on port ${PORT}`);
});
