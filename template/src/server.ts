import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const PORT = env.PORT;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      logger.info(`Server listening on port ${PORT} (${env.NODE_ENV})`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`Received ${signal}, shutting down gracefully`);

      server.close(async () => {
        logger.info('HTTP server closed');
        await disconnectDB();
        logger.info('Shutdown complete');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));

    process.on('uncaughtException', (err: Error) => {
      logger.error('Uncaught exception, shutting down:', err.name, err.message);
      if (err.stack) {
        logger.error(err.stack);
      }
      process.exit(1);
    });

    process.on('unhandledRejection', (err: unknown) => {
      logger.error('Unhandled rejection, shutting down:', String(err));
      process.exit(1);
    });
  } catch (error: unknown) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

void startServer();
