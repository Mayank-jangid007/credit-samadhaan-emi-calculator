import { createApp } from './app.js';
import { config } from './config.js';

const server = createApp().listen(config.port, () => {
  console.log(`EMI API listening on http://localhost:${config.port} (${config.nodeEnv})`);
});

// Graceful shutdown: stop taking new requests, finish the current ones.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`${signal} received, shutting down...`);
    server.close(() => process.exit(0));
  });
}
