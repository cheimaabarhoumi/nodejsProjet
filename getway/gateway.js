const express = require('express');
const axios = require('axios');
const app = express();
const port = process.env.GATEWAY_PORT || 5000;

// Service discovery server URL
const discoveryServerUrl = process.env.DISCOVERY_URL || 'http://localhost:4000';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Health check endpoint (avant le routing)
app.get('/health', (req, res) => {
    res.json({
        success: true,
        service: 'gateway',
        status: 'healthy',
        timestamp: new Date()
    });
});

// Service routing configuration
const serviceRoutes = {
    '/api/films': 'service-films',
    '/api/genres': 'service-films',
    '/api/horaires': 'service-horaires',
    '/api/projections': 'service-horaires',
    '/api/search': 'service-horaires',
    '/api/reservations': 'service-reservations',
    '/api/tickets': 'service-reservations',
    '/api/reviews': 'service-reviews',
    '/api/rooms': 'service-salles',
    '/api/seats': 'service-salles',
    '/api/users': 'service-users'
};

// Middleware to resolve service from route
app.use(async (req, res, next) => {
    try {
        // Find matching service for the route
        let targetServiceName = null;
        for (const [route, service] of Object.entries(serviceRoutes)) {
            if (req.path.startsWith(route)) {
                targetServiceName = service;
                break;
            }
        }

        if (!targetServiceName) {
            return res.status(404).json({
                success: false,
                message: 'Route not found',
                available_services: Object.keys(serviceRoutes)
            });
        }

        // Get service info from discovery server
        const response = await axios.get(`${discoveryServerUrl}/services/${targetServiceName}`);
        const service = response.data.service;

        req.targetService = service;
        req.targetServiceUrl = `http://${service.address}:${service.port}`;
        next();
    } catch (error) {
        console.error('Service Discovery Error:', error.message);
        res.status(503).json({
            success: false,
            message: 'Service discovery unavailable or service not found',
            error: error.message
        });
    }
});

// Route requests to target microservice
app.use(async (req, res) => {
    try {
        // Construct the target URL
        const targetPath = req.originalUrl.split('?')[0];
        const queryString = req.originalUrl.includes('?') ? '?' + req.originalUrl.split('?')[1] : '';
        const targetUrl = `${req.targetServiceUrl}${targetPath}${queryString}`;

        console.log(`→ Routing to: ${targetUrl}`);

        // Filtrer les headers problématiques
        const headersToForward = { ...req.headers };
        delete headersToForward.host;
        delete headersToForward['content-length'];
        delete headersToForward.connection;

        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                ...headersToForward,
                'X-Forwarded-For': req.ip,
                'X-Forwarded-Proto': req.protocol,
                'X-Forwarded-Host': req.hostname
            },
            timeout: 30000
        });

        res.status(response.status).json(response.data);
    } catch (error) {
        if (error.response) {
            // Service returned an error
            res.status(error.response.status).json(error.response.data);
        } else if (error.code === 'ECONNREFUSED') {
            res.status(503).json({
                success: false,
                message: 'Service unavailable',
                service: req.targetService?.name
            });
        } else {
            console.error('Gateway Error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Gateway error',
                error: error.message
            });
        }
    }
});

// Start gateway server
app.listen(port, () => {
    console.log(`\n[START] API Gateway running on port ${port}`);
    console.log(`[INFO] Discovery Server: ${discoveryServerUrl}`);
    console.log(`[INFO] Base URL: http://localhost:${port}`);
    console.log(`\n[INFO] Available routes:`);
    Object.entries(serviceRoutes).forEach(([route, service]) => {
        console.log(`   ${route} → ${service}`);
    });
    console.log(`\n`);
});
