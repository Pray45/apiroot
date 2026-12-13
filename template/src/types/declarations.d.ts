declare module 'xss-clean' {
  import type { RequestHandler } from 'express';
  const xss: () => RequestHandler;
  export default xss;
}

declare module 'express-mongo-sanitize' {
  import type { Request, RequestHandler } from 'express';
  interface MongoSanitizeOptions {
    replaceWith?: string;
    allowDots?: boolean;
    dryRun?: boolean;
    onSanitize?: (params: { req: Request; key: string }) => void;
  }
  const mongoSanitize: (options?: MongoSanitizeOptions) => RequestHandler;
  export default mongoSanitize;
}
