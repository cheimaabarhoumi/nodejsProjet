const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const db = require('./database');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.SERVICE_HORAIRES_PORT || 3002;
const SERVICE_NAME = 'service-horaires';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  next();
});

db.connectDB();

const horaireRoutes = require('./routes/horaires');
const projectionRoutes = require('./routes/projection');
const searchRoutes = require('./routes/search');

app.use('/api/horaires', horaireRoutes);
app.use('/api/projections', projectionRoutes);
app.use('/api/search', searchRoutes);

app.get('/health', (req, res) => {
  res.json({
    success: true,
    service: SERVICE_NAME,
    status: 'healthy',
    timestamp: new Date(),
    version: '1.1.0'
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route non trouvée' });
});

app.use(errorHandler);

// Function to register service
async function registerService() {
  try {
    const serviceData = {
      name: SERVICE_NAME,
      address: process.env.SERVICE_HOST || SERVICE_NAME,
      port: PORT,
      version: '1.1.0',
      health_check_url: '/health'
    };
    await axios.post(`${DISCOVERY_URL}/register`, serviceData);
    console.log(`[INFO] ${SERVICE_NAME} registered with service discovery`);
  } catch (error) {
    console.error(`[ERROR] Failed to register ${SERVICE_NAME}: ${error.message}`);
  }
}

// Function to unregister service
async function unregisterService() {
  try {
    await axios.post(`${DISCOVERY_URL}/unregister`, {
      name: SERVICE_NAME,
      port: PORT
    });
    console.log(`[INFO] ${SERVICE_NAME} unregistered from service discovery`);
  } catch (error) {
    console.error(`✗ Failed to unregister ${SERVICE_NAME}:`, error.message);
  }
}

// Start server and register with service discovery
const server = app.listen(PORT, async () => {
  console.log(`[START] ${SERVICE_NAME} running on port ${PORT}`);
  await registerService();
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await unregisterService();
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;