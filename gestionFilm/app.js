require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { registerService, unregisterService } = require('./utils/serviceRegistry');

const filmRoutes = require('./routes/filmRoutes');
const genreRoutes = require('./routes/genreRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();
const PORT = process.env.SERVICE_FILMS_PORT || 3001;
const SERVICE_NAME = 'service-films';

app.use(cors());
app.use(express.json());

connectDB();

// API Routes
app.use('/api/genres', genreRoutes);
app.use('/api/films', filmRoutes);
app.use('/api/stats', statsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        service: SERVICE_NAME,
        status: 'healthy',
        timestamp: new Date()
    });
});

// Start server and register with service discovery
const server = app.listen(PORT, async () => {
    console.log(`[START] ${SERVICE_NAME} running on port ${PORT}`);
    
    // Register with service discovery
    await registerService(SERVICE_NAME, PORT, '1.0.0');
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM signal received: closing HTTP server');
    await unregisterService(SERVICE_NAME, PORT);
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
});

module.exports = app;
