const express = require('express');
const app = express();
const port = process.env.DISCOVERY_PORT || 4000;

// Map to store services with health status
const services = new Map();

// Middleware
app.use(express.json());

// Register a service
app.post('/register', (req, res) => {
    const { name, address, port, version, health_check_url } = req.body;

    if (!name || !address || !port) {
        return res.status(400).json({ 
            success: false,
            message: 'Missing required fields: name, address, port' 
        });
    }

    const serviceKey = `${name}:${port}`;
    const service = {
        name,
        address,
        port,
        version: version || '1.0.0',
        health_check_url: health_check_url || '/health',
        registered_at: new Date(),
        last_heartbeat: new Date(),
        status: 'active'
    };

    services.set(serviceKey, service);
    console.log(`[INFO] Service registered: ${name} at ${address}:${port}`);
    
    res.status(200).json({ 
        success: true,
        message: 'Service registered successfully',
        service: service
    });
});

// Unregister a service
app.post('/unregister', (req, res) => {
    const { name, port } = req.body;

    if (!name || !port) {
        return res.status(400).json({ 
            success: false,
            message: 'Missing required fields: name, port' 
        });
    }

    const serviceKey = `${name}:${port}`;
    if (services.delete(serviceKey)) {
        console.log(`[INFO] Service unregistered: ${name}:${port}`);
        res.status(200).json({ 
            success: true,
            message: 'Service unregistered successfully' 
        });
    } else {
        res.status(404).json({ 
            success: false,
            message: 'Service not found' 
        });
    }
});

// Get all services
app.get('/services', (req, res) => {
    const servicesList = Array.from(services.values());
    res.json({
        success: true,
        count: servicesList.length,
        services: servicesList
    });
});

// Get service by name
app.get('/services/:name', (req, res) => {
    const name = req.params.name;
    const matchingServices = Array.from(services.values()).filter(s => s.name === name);
    
    if (matchingServices.length === 0) {
        return res.status(404).json({
            success: false,
            message: `Service '${name}' not found`
        });
    }

    res.json({
        success: true,
        service: matchingServices[0]
    });
});

// Heartbeat endpoint (for service health monitoring)
app.post('/heartbeat', (req, res) => {
    const { name, port } = req.body;

    if (!name || !port) {
        return res.status(400).json({ 
            success: false,
            message: 'Missing required fields: name, port' 
        });
    }

    const serviceKey = `${name}:${port}`;
    const service = services.get(serviceKey);

    if (service) {
        service.last_heartbeat = new Date();
        service.status = 'active';
        res.status(200).json({ 
            success: true,
            message: 'Heartbeat received' 
        });
    } else {
        res.status(404).json({ 
            success: false,
            message: 'Service not found' 
        });
    }
});

// Health check of discovery service
app.get('/health', (req, res) => {
    res.json({
        success: true,
        service: 'service-discovery',
        status: 'healthy',
        timestamp: new Date()
    });
});

// Start service discovery server
app.listen(port, () => {
    console.log(`\n[START] Service Discovery running on port ${port}`);
    console.log(`[INFO] Register services at: http://localhost:${port}/register`);
    console.log(`[INFO] List services at: http://localhost:${port}/services\n`);
});
