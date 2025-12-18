/**
 * Service Registration Helper
 * Registers the microservice with the Service Discovery server
 */

const axios = require('axios');

const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

async function registerService(serviceName, port, version = '1.0.0') {
    try {
        const serviceData = {
            name: serviceName,
            address: process.env.SERVICE_HOST || serviceName,
            port: port,
            version: version,
            health_check_url: '/health'
        };

        const response = await axios.post(`${DISCOVERY_URL}/register`, serviceData);
        console.log(`[INFO] Successfully registered ${serviceName} on port ${port}`);
        return response.data;
    } catch (error) {
        console.error(`[ERROR] Failed to register ${serviceName}:`, error.message);
        // Don't throw, allow service to start even if registration fails
        return null;
    }
}

async function unregisterService(serviceName, port) {
    try {
        const response = await axios.post(`${DISCOVERY_URL}/unregister`, {
            name: serviceName,
            port: port
        });
        console.log(`[INFO] Successfully unregistered ${serviceName}`);
        return response.data;
    } catch (error) {
        console.error(`[ERROR] Failed to unregister ${serviceName}:`, error.message);
    }
}

module.exports = { registerService, unregisterService };
