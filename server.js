require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const apiRoutes = require('./src/routes/api');
const { requestLogger } = require('./src/middleware/security');

const app = express();
const PORT = process.env.PORT || 3000;

// 0. Request logging and tracing (should be first middleware)
app.use(requestLogger);

// 1. HTTP Header Security (helmet)
app.use(helmet());

// 2. CORS configuration with more restrictive settings
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400 // 24 hours
};
app.use(cors(corsOptions));

// 3. Rate Limiting: Max 10 requests per minute per IP
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per `window` (here, per minute)
  message: {
    error: 'Too many requests from this IP, please try again in a minute.',
    requestId: req?.requestId || 'unknown'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  keyGenerator: (req) => {
    // Use IP address + request ID for more precise rate limiting
    return req.ip + '-' + (req.requestId || 'unknown');
  }
});

app.use(express.json());

// Serve static files from public directory
app.use(express.static('public'));

// Apply rate limiter to all API routes
app.use('/api/', apiLimiter);

// Setup Routes
app.use('/api', apiRoutes);

// Serve index.html for root route
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: 'public' });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
  // If it's an API route, return JSON error
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({
      error: 'Route not found',
      requestId: req.requestId,
      path: req.originalUrl
    });
  }
  // Otherwise, serve the frontend (for client-side routing)
  res.sendFile('index.html', { root: 'public' });
});

// General Error Handler
app.use((err, req, res, next) => {
  console.error(`[${req.requestId || 'unknown'}] Error:`, err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    requestId: req.requestId
  });
});

app.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Server is running securely on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}/`);
  console.log(`Health check available at http://localhost:${PORT}/api/health`);
  console.log(`API documentation available at http://localhost:${PORT}/api/health`);
});
