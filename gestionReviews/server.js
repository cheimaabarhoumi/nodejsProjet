// server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');

const connectDB = require('./src/config/db');
const reviewRoutes = require('./src/routes/reviewRoutes');
const statsRoutes = require('./src/routes/statsRoutes');

const app = express();
const PORT = process.env.SERVICE_REVIEWS_PORT || 3004;
const SERVICE_NAME = 'service-reviews';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ 
    success: true,
    service: SERVICE_NAME,
    status: 'healthy',
    timestamp: new Date()
  });
});

// Routes
app.use('/api/reviews', reviewRoutes);
app.use('/api', statsRoutes);

// Function to register service
async function registerService() {
  try {
    const serviceData = {
      name: SERVICE_NAME,
      address: process.env.SERVICE_HOST || SERVICE_NAME,
      port: PORT,
      version: '1.0.0',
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
    console.error(`[ERROR] Failed to unregister ${SERVICE_NAME}: ${error.message}`);
  }
}

connectDB().then(() => {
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
});