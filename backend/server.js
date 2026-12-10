const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB } = require('./config/db');
const ensureAdminAccount = require('./services/adminBootstrap');
const requestLogger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const donorRoutes = require('./routes/donorRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const requestRoutes = require('./routes/requestRoutes');

const app = express();

const configuredOrigins = (process.env.CLIENT_URL || process.env.CORS_ORIGIN || '')
  .split(',').map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = [...configuredOrigins, 'http://localhost:5173', 'http://127.0.0.1:5173'];

app.use((req, res, next) => {
  const origin = req.get('Origin');
  const forwardedHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const forwardedProto = (req.get('x-forwarded-proto') || 'https').split(',')[0].trim();
  let sameOrigin = false;
  try {
    sameOrigin = Boolean(origin && forwardedHost && new URL(origin).host === forwardedHost && new URL(origin).protocol === `${forwardedProto}:`);
  } catch (_error) {
    sameOrigin = false;
  }
  cors({
    origin(requestOrigin, callback) {
      if (!requestOrigin || allowedOrigins.includes(requestOrigin) || sameOrigin) return callback(null, true);
      return callback(new Error('Origin is not allowed by CORS'));
    }
  })(req, res, next);
});
app.use(express.json());
app.use(requestLogger);

// Health check routes
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Blood Bank Management System API is running'
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await require('./config/db').getDB().get('SELECT 1');
    res.status(200).json({ success: true, status: 'ok', database: 'connected' });
  } catch (_error) {
    res.status(503).json({ success: false, status: 'degraded', database: 'disconnected' });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/requests', requestRoutes);

// 404 and centralized error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  await connectDB();
  const admin = await ensureAdminAccount();
  if (admin) console.log(`Admin account ready for ${admin.email}`);
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exit(1);
});
