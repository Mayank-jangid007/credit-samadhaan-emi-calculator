import express from 'express';
import { config } from './config.js';
import emiRoutes from './routes/emi.routes.js';
import { requestId, securityHeaders, cors, rateLimit } from './middleware/security.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

// App factory: building the app is separate from starting the server,
// which is what lets tests import it without opening a fixed port.
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(securityHeaders);
  app.use(cors);
  app.use(rateLimit(config.rateLimit));
  app.use(express.json({ limit: '10kb' })); // reject oversized bodies early

  app.use('/api', emiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
