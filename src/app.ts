import './config/env'; // valida variáveis de ambiente na inicialização
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { connectDatabase } from './config/database';
import { redis } from './config/redis';
import routes from './routes';
import { errorMiddleware } from './middleware/error.middleware';
import { env } from './config/env';

const app = express();

// ── Middleware global ──────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/v1', routes);

// ── Error handler ──────────────────────────────────────────────────────────
app.use(errorMiddleware);

// ── Bootstrap ──────────────────────────────────────────────────────────────
async function bootstrap() {
  await connectDatabase();
  await redis.connect();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${env.PORT}`);
    console.log(`   Environment: ${env.NODE_ENV}`);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});

export default app;
