import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import { createApp, allowedOrigins } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/index.js';

const PORT = Number(process.env.PORT) || 5000;
const REQUIRED_ENV = ['MONGO_URI', 'JWT_SECRET'];

async function start() {
  const required = process.env.S3_BUCKET?.trim()
    ? [...REQUIRED_ENV, 'AWS_REGION', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'] // photos/videos go to S3
    : REQUIRED_ENV;
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    throw new Error(
      `Missing ${missing.join(', ')}. Set it in server/.env (local) or in your host's environment settings (Render → Environment).`
    );
  }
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
