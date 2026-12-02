import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  securityHeaders,
  createRateLimiter,
  errorHandler,
  notFoundHandler
} from './middleware/security.js';

import airportsRouter from './routes/airports.js';
import flightsRouter from './routes/flights.js';
import bookingsRouter from './routes/bookings.js';
import authRouter from './routes/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Comprehensive HTTP Security Headers
app.use(securityHeaders);

// 2. Strict CORS Configuration (prevents wildcard origin SEC-10)
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5000',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '1mb' }));

// 3. Sliding Window Rate Limiting (SEC-12)
const generalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'API rate limit exceeded. Please wait a moment before sending more requests.'
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts. Please try again in 15 minutes.'
});

// Apply rate limiters
app.use('/api', generalLimiter);
app.use('/api/auth', authLimiter);

// 4. API Routes
app.use('/api/airports', airportsRouter);
app.use('/api/flights', flightsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/auth', authRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'SkyWings Flight Booking Engine'
  });
});

// Handle unknown /api/* endpoints with clean 404
app.all('/api/*', notFoundHandler);

// 5. Serve frontend build in production
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('Flight Booking API Server Running. Please start client in dev mode via "npm run dev".');
    }
  });
});

// 6. Centralized Error Handler (CWE-754 / CWE-390 fix)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✈️  SkyWings Flight Engine Server running on http://localhost:${PORT}`);
});
