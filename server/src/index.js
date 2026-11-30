import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import { createApp, allowedOrigins } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/index.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: allowedOrigins, credentials: true } });
  initSocket(io);

  server.listen(PORT, () => {
    console.log(`✔ ನಮ್ಮ ಆಸ್ತಿ API running on http://localhost:${PORT}  — ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ!`);
  });
}

start().catch((err) => {
  console.error('✖ Failed to start server:', err.message);
  process.exit(1);
});
