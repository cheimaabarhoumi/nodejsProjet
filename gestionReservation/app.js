const express = require('express');
const axios = require('axios');
const connectDB = require('./config/db');

// Import des routes
const reservationRoutes = require('./routes/reservationRoutes');
const ticketRoutes = require('./routes/ticketRoutes');

const app = express();
const PORT = process.env.SERVICE_RESERVATIONS_PORT || 3003;
const SERVICE_NAME = 'service-reservations';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

// Middleware pour lire le JSON
app.use(express.json());

// Connexion à la base MongoDB
connectDB();

// Routes principales
app.use('/api/reservations', reservationRoutes);
app.use('/api/tickets', ticketRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    service: SERVICE_NAME,
    status: 'healthy',
    timestamp: new Date()
  });
});

// Route test pour vérifier que le serveur tourne
app.get('/', (req, res) => {
  res.send('Microservice Reservations & Tickets Fonctionnel !');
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

// Démarrage du serveur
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
