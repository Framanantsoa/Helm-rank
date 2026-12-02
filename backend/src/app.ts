import express from 'express';
import cors, { CorsOptions } from 'cors';
import helmet from 'helmet';
import { healthRouter } from './routes/health.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { AppError } from './utils/api-response.js';
import { stageRouter } from './routes/stage.routes.js';

const allowedOrigins = (process.env['CORS_ORIGIN']
 ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
  
  // CORS configurations
const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(
      new AppError('Origin not allowed by CORS', 403, { origin }),
    );
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());

// Route preffixes
app.use('/api/health', healthRouter);
app.use('/api/stages', stageRouter);

app.use(errorMiddleware);

export { app };
