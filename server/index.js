// server/index.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.get('/', (req, res) => res.send('Meeting server alive'));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"]
  }
});

// rooms map: roomId -> Set(socketId)
const rooms = {};

io.on('connection', (socket) => {
  console.log('client connected', socket.id);

  socket.on('join-room', ({ roomId, name }) => {
    socket.join(roomId);
    if (!rooms[roomId]) rooms[roomId] = new Set();

    // gửi danh sách user đã có trong room cho user mới
    const otherUsers = Array.from(rooms[roomId]);
    socket.emit('all-users', otherUsers);

    // thêm user mới vào room
    rooms[roomId].add(socket.id);

    // thông báo cho các user khác
    socket.to(roomId).emit('user-joined', socket.id);

    socket.data.roomId = roomId;
    socket.data.name = name;
    console.log(`${name} joined room ${roomId}`);
  });

  socket.on('signal', ({ to, from, signal }) => {
    io.to(to).emit('signal', { from, signal });
  });

  socket.on('chat-message', ({ roomId, message, name }) => {
    io.to(roomId).emit('chat-message', {
      from: socket.id,
      name,
      message,
      time: Date.now(),
    });
  });

  socket.on('disconnect', () => {
    const roomId = socket.data.roomId;
    if (roomId && rooms[roomId]) {
      rooms[roomId].delete(socket.id);
      socket.to(roomId).emit('user-left', socket.id);
      if (rooms[roomId].size === 0) delete rooms[roomId];
    }
    console.log('client disconnected', socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
