import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();
const clientDistDir = path.resolve(env.serverRoot, '..', 'client', 'dist');
const clientIndexHtml = path.join(clientDistDir, 'index.html');
const hasClientBuild = fs.existsSync(clientIndexHtml);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: false,
    originAgentCluster: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use((req, res, next) => {
  const host = req.get('host');
  const sameOriginHttp = host ? `http://${host}` : '';
  const sameOriginHttps = host ? `https://${host}` : '';

  return cors({
    origin(origin, callback) {
      if (
        !origin ||
        origin === sameOriginHttp ||
        origin === sameOriginHttps ||
        env.corsOrigins.includes(origin) ||
        env.nodeEnv === 'development'
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })(req, res, next);
});

app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Static uploaded assets (images & PDF documents)
app.use('/uploads', express.static(env.uploadsDir));

app.use('/api', apiRoutes);

if (hasClientBuild) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(clientIndexHtml);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      name: 'Nepal Pharma Times API',
      status: 'running',
      endpoints: {
        health: '/api/health',
        bootstrap: '/api/bootstrap',
      },
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

