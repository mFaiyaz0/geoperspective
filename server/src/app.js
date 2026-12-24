import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import eventsRoutes from './routes/events.js';
import scenariosRoutes from './routes/scenarios.js';
import qaRoutes from './routes/qa.js';
import personasRoutes from './routes/personas.js';
import governanceRoutes from './routes/governance.js';
import graphRoutes from './routes/graph.js';
import newsRoutes from './routes/news.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, '../../client/dist');

const app = express();

const allowedOrigins = new Set(
  [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173']
    .filter(Boolean)
    .flatMap((value) => value.split(',').map((origin) => origin.trim()))
);

app.disable('x-powered-by');
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '256kb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'geoperspective-api', time: new Date().toISOString() });
});

app.use('/api/events', eventsRoutes);
app.use('/api/scenarios', scenariosRoutes);
app.use('/api/qa', qaRoutes);
app.use('/api/personas', personasRoutes);
app.use('/api/governance', governanceRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/news', newsRoutes);
app.use('/api', notFound);

if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
