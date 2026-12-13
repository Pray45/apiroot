import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';
import { env } from './env.js';

export const connectDB = async (retries: number = env.MONGO_MAX_RETRIES): Promise<void> => {
  for (let i = 0; i < retries; i++) {
    try {
      const options: mongoose.ConnectOptions = {
        maxPoolSize: env.MONGO_MAX_POOL_SIZE,
        serverSelectionTimeoutMS: env.MONGO_SERVER_SELECTION_TIMEOUT,
        socketTimeoutMS: env.MONGO_SOCKET_TIMEOUT,
      };

      await mongoose.connect(env.MONGO_URL, options);
      logger.info('MongoDB connected');
      return;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error(`MongoDB connection attempt ${i + 1}/${retries} failed:`, message);
      if (i < retries - 1) {
        const delay = (i + 1) * env.MONGO_RETRY_DELAY_MS;
        logger.info(`Retrying MongoDB connection in ${delay / 1000}s`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  logger.error('Failed to connect to MongoDB after maximum retries');
  process.exit(1);
};

mongoose.connection.on('error', (err: unknown) => {
  logger.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose disconnected from MongoDB');
});

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  } catch (err: unknown) {
    logger.error('Error closing MongoDB connection:', err);
  }
};
