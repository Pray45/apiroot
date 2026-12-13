import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { validateEnv, env } from './config/env.js';
import { configureSecurity, configureRateLimiting } from './middlewares/security.js';
import { configureLogging } from './middlewares/logging.js';
import { requestId } from './middlewares/request-id.js';
import { errorHandler } from './middlewares/error-handler.js';
import { notFound } from './middlewares/not-found.js';
import routes from './routes/index.js';

validateEnv();

const app: Express = express();

// Express 5 defines req.query as a getter; make it writable for sanitization middlewares.
app.use((req: Request, _res: Response, next: NextFunction) => {
  const originalQuery = req.query;
  Object.defineProperty(req, 'query', {
    ...Object.getOwnPropertyDescriptor(req, 'query'),
    value: originalQuery,
    writable: true,
    configurable: true,
  });
  next();
});

app.use(requestId);
configureSecurity(app);

app.use(express.json({ limit: env.BODY_PARSER_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: env.BODY_PARSER_LIMIT }));

configureRateLimiting(app);
configureLogging(app);

app.use(env.API_PREFIX, routes);
app.use(notFound);
app.use(errorHandler);

export default app;
