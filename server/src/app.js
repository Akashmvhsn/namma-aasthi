import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import { CLIENT_DIST, UPLOAD_DIR } from './config/paths.js';

// CLIENT_URL (comma separated) + the public URL Render assigns automatically (RENDER_EXTERNAL_URL)
export const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:5173', process.env.RENDER_EXTERNAL_URL]
  .filter(Boolean)
  .join(',')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false, // SPA loads OpenStreetMap tiles + Google Fonts
      crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow images/videos to load from the client origin
    })
  );
  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: false }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'Namma Aasthi API', time: new Date() }));
  app.use('/api', routes);
  app.use('/api', notFound);

  // In production the same server also serves the built React app
  const indexHtml = path.join(CLIENT_DIST, 'index.html');
  if (fs.existsSync(indexHtml)) {
    app.use(express.static(CLIENT_DIST, { index: false, maxAge: '1h' }));
    app.get(/^\/(?!api\/|uploads\/|socket\.io\/).*/, (_req, res) => res.sendFile(indexHtml));
  } else {
    // API-only deployment (website hosted elsewhere, e.g. S3)
    app.get('/', (_req, res) => res.json({ ok: true, name: 'Namma Aasthi API', health: '/api/health' }));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
