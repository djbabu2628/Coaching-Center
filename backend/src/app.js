/* ============================================================
   BSA Backend — Express Application Setup
   Middleware stack, routes, error handling
   ============================================================ */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const env = require('./config/env');
const routes = require('./routes');
const uploadRoutes = require('./routes/uploadRoutes');
const errorHandler = require('./middleware/errorHandler');
const ApiResponse = require('./utils/ApiResponse');
const HTTP = require('./constants/httpStatus');

const app = express();

// ─── Security Middleware ──────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS
app.use(cors({
  origin: env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.isProd ? 100 : 1000,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Stricter rate limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 10 : 100,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
});
app.use('/api/auth/login', authLimiter);

// ─── Body Parsing ─────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Sanitization ─────────────────────────────
app.use(mongoSanitize());
app.use(xss());

// ─── Compression ──────────────────────────────
app.use(compression());

// ─── Logging ──────────────────────────────────
if (env.isDev) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ─── API Routes ───────────────────────────────
app.use('/api', routes);
app.use('/api/upload', uploadRoutes);

// ─── 404 Handler ──────────────────────────────
app.use((req, res) => {
  ApiResponse.error(res, HTTP.NOT_FOUND, `Route ${req.originalUrl} not found`);
});

// ─── Global Error Handler ─────────────────────
app.use(errorHandler);

module.exports = app;
