const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const db = require('./db');
const bcrypt = require('bcryptjs');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Сервер работает!' });
});

//  РЕГИСТРАЦИЯ 
app.post('/api/register', async (req, res) => {
  console.log('📩 /register body:', req.body);
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Ник и пароль обязательны' });
  }
  try {
    const existing = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    if (existing) {
      return res.status(400).json({ error: 'Пользователь уже существует' });
    }
    const hash = bcrypt.hashSync(password, bcrypt.genSaltSync(10));
    const lastId = await new Promise((resolve, reject) => {
      db.run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash], function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
    res.status(201).json({ message: 'Пользователь создан', userId: lastId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка' });
  }
});

//  ЛОГИН 
app.post('/api/login', async (req, res) => {
  console.log('📩 /login body:', req.body);
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Ник и пароль обязательны' });
  }
  try {
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    if (!user) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    const match = bcrypt.compareSync(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    res.json({ message: 'Успешный вход', userId: user.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка' });
  }
});

//  ПОИСК ПОЛЬЗОВАТЕЛЕЙ 
app.get('/api/users', (req, res) => {
  const search = req.query.search || '';
  if (search.length < 1) {
    return res.json([]);
  }
  const query = `SELECT id, username FROM users WHERE username LIKE ? LIMIT 20`;
  db.all(query, [`%${search}%`], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Ошибка БД' });
    }
    res.json(rows);
  });
});

//  WEBSOCKET 
io.on('connection', (socket) => {
  console.log('🟢 Новый клиент:', socket.id);

  socket.on('send_message', (data) => {
    console.log('📨 Сообщение от', socket.id, ':', data);
    io.emit('receive_message', {
      id: Date.now(),
      username: data.username || 'Аноним',
      text: data.text,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('🔴 Клиент отключился:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Бэкенд запущен на порту ${PORT}`);
});