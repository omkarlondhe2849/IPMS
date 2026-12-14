import 'dotenv/config';
import { createApp } from './app.js';
import { ensureUploadDir } from './adapters/storage.adapter.js';
import { closeCache } from './adapters/cache.adapter.js';

const PORT = Number(process.env.PORT || 5000);

async function start() {
  await ensureUploadDir();
  const app = createApp();
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`IPMS Modular Monolith Backend listening on port ${PORT}`);
  });

  const shutdown = async () => {
    await closeCache();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start IPMS backend:', err);
  process.exit(1);
});
