const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const compression = require('compression');

const AppError = require('./utils/appError');
const globalErrorHandler = require('./middlewares/error.middleware');

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const agencyRoutes = require('./routes/agency.routes');
const employmentRoutes = require('./routes/employment.routes');
const consumerRoutes = require('./routes/consumer.routes');
// const consumerFormsRoutes = require('./routes/consumer-forms.routes');
const consumerFormsRouter = require('./routes/consumerForms.routes')
const nurseFormsRoutes = require('./routes/nurse-forms.routes');
const directorFormsRoutes = require('./routes/director-forms.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const notificationRoutes = require('./routes/notification.routes');
const metaRoutes = require('./routes/meta.routes');


const app = express();

// ─── Security Headers ────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy: origin ${origin} not allowed`));
      }
    },
    credentials: true, // Allow cookies / Authorization headers
  })
);

// ─── Logging ─────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Rate Limiting ───────────────────────────────────────────────────────────
// Strict limit for auth endpoints (prevent brute-force)
const authLimiter = rateLimit({
  max: 20,
  windowMs: 60 * 60 * 1000, // 1 hour
  message: 'Too many login attempts from this IP. Please try again in an hour.',
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limit — generous enough for active logged-in sessions
const apiLimiter = rateLimit({
  max: 500,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP. Please try again in an hour.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/forgot-password', authLimiter);
app.use('/api', apiLimiter);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Data Sanitization ───────────────────────────────────────────────────────
app.use(mongoSanitize()); // NoSQL injection
app.use(xss());           // XSS

// ─── HTTP Parameter Pollution ────────────────────────────────────────────────
app.use(
  hpp({
    whitelist: ['sort', 'fields', 'page', 'limit', 'status', 'role'],
  })
);

// ─── Compression ─────────────────────────────────────────────────────────────
app.use(compression());

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/agencies', agencyRoutes);
app.use('/api/v1/employment', employmentRoutes);
app.use('/api/v1/consumers', consumerRoutes);
// app.use('/api/v1/consumer-forms', consumerFormsRoutes);
app.use('/api/v1/consumer-forms', consumerFormsRouter);
app.use('/api/v1/nurse-forms', nurseFormsRoutes);
app.use('/api/v1/director-forms', directorFormsRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/meta', metaRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find '${req.originalUrl}' on this server`, 404));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(globalErrorHandler);

module.exports = app;
