const express = require('express');
const dotenv = require('dotenv');
const axios = require('axios');
const connectDB = require('./db/connection');

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.SERVICE_SALLES_PORT || 3005;
const SERVICE_NAME = 'service-salles';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

app.use(express.json());

app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/seats', require('./routes/seats'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    service: SERVICE_NAME,
    status: 'healthy',
    timestamp: new Date()
  });
});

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
