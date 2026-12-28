import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(serverRoot, '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  serverRoot,
  uploadsDir: path.join(serverRoot, 'uploads'),
  resumesDir: path.join(serverRoot, 'storage', 'resumes'),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'nepal_pharma_times',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'npt_dev_secret_key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || 'Nepal Pharma Admin',
    email: process.env.ADMIN_EMAIL || 'admin@nepalpharmatimes.com.np',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
  },
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  clientUrl: (
    process.env.CLIENT_URL ||
    (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0] ||
    'http://localhost:5173'
  )
    .trim()
    .replace(/\/+$/, ''),
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure:
      process.env.SMTP_SECURE !== undefined
        ? String(process.env.SMTP_SECURE).toLowerCase() !== 'false'
        : (Number(process.env.SMTP_PORT) || 465) === 465,
    user: process.env.SMTP_USER || 'noreply.jbg@gmail.com',
    appPassword: String(process.env.SMTP_APP_PASSWORD || '').replace(/\s+/g, ''),
    fromName: process.env.MAIL_FROM_NAME || 'Nepal Pharma Times',
  },
};

