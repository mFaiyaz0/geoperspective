import 'dotenv/config';
import app from './app.js';
import { connectDB } from './db.js';

const PORT = Number(process.env.PORT) || 5050;

async function start() {
  try {
    await connectDB();
    console.log('[GeoPerspective] MongoDB connected');
    const server = app.listen(PORT, () => {
      console.log(`[GeoPerspective] API listening on http://localhost:${PORT}`);
    });
    const shutdown = async (signal) => {
      console.log(`\n[GeoPerspective] ${signal} received, closing server…`);
      server.close(async () => {
        const mongoose = (await import('mongoose')).default;
        await mongoose.connection.close();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[GeoPerspective] Failed to start:', error.message);
    process.exit(1);
  }
}

start();
