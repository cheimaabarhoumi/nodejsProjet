# Microservices Architecture - Cinema Management System

## 🏗️ Architecture Overview

This project implements a complete microservices architecture for a cinema management system with:

- **Service Discovery**: Automatic service registration and discovery
- **API Gateway**: Single entry point for all requests
- **Entry Point**: HTTP gateway that proxies to the API Gateway
- **Multiple Microservices**: Films, Horaires, Reservations, Reviews, Salles, Users

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      Client Applications                         │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
         ┌──────────────────────┐
         │   Entry Point        │
         │   (Port 3000)        │
         └──────────┬───────────┘
                    │
                    ▼
         ┌──────────────────────┐
         │   API Gateway        │
         │   (Port 5000)        │
         └──────────┬───────────┘
                    │
         ┌──────────┴──────────────┬──────────┬──────────────┐
         ▼                         ▼          ▼              ▼
    ┌─────────┐          ┌──────────┐  ┌──────────┐  ┌──────────┐
    │  Films  │          │ Horaires │  │Reserv.  │  │ Reviews  │
    │ 3001    │          │  3002    │  │  3003    │  │  3004    │
    └─────────┘          └──────────┘  └──────────┘  └──────────┘
         ▼                    ▼             ▼              ▼
    ┌─────────┐          ┌──────────┐  ┌──────────┐  ┌──────────┐
    │  Salles │          │ Users    │
    │ 3005    │          │  3006    │
    └─────────┘          └──────────┘
         
    ┌──────────────────────────────────────┐
    │    Service Discovery                 │
    │    (Port 4000)                       │
    │    - Registers services              │
    │    - Tracks service status           │
    │    - Health monitoring               │
    └──────────────────────────────────────┘
         ▲                    ▲
         │         Heartbeat  │
         └────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- MongoDB
- Docker & Docker Compose (optional)

### Manual Installation & Startup

1. **Start Service Discovery**
```bash
cd service-discovery
npm install
npm start
```
Service will run on `http://localhost:4000`

2. **Start API Gateway**
```bash
cd getway
npm install
npm start
```
Gateway will run on `http://localhost:5000`

3. **Start Entry Point**
```bash
cd entrypoint
npm install
npm start
```
Entry point will run on `http://localhost:3000`

4. **Start Microservices** (in separate terminals)

```bash
# Films Service
cd gestionFilm && npm install && npm start

# Horaires Service
cd gestionHoraire && npm install && npm start

# Reservations Service
cd gestionReservation && npm install && npm start

# Reviews Service
cd gestionReviews && npm install && npm start

# Salles Service
cd gestionSalles && npm install && npm start

# Users Service
cd user && npm install && npm start
```

### Docker Compose Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 📋 Service Configuration

### Environment Variables

Each service should have a `.env` file with:

```env
PORT=3001                          # Service port
DISCOVERY_URL=http://localhost:4000  # Service discovery URL
MONGO_URI=mongodb://localhost:27017/database  # MongoDB connection
NODE_ENV=development
```

### Service Port Mapping

| Service | Port | Name |
|---------|------|------|
| Entry Point | 3000 | entrypoint |
| Films | 3001 | service-films |
| Horaires | 3002 | service-horaires |
| Reservations | 3003 | service-reservations |
| Reviews | 3004 | service-reviews |
| Salles | 3005 | service-salles |
| Users | 3006 | service-users |
| Gateway | 5000 | gateway |
| Service Discovery | 4000 | service-discovery |

## 🔌 API Endpoints

### Service Discovery API

**Register a Service**
```http
POST /register
Content-Type: application/json

{
  "name": "service-films",
  "address": "localhost",
  "port": 3001,
  "version": "1.0.0",
  "health_check_url": "/health"
}
```

**Get All Services**
```http
GET /services
```

**Get Service by Name**
```http
GET /services/:name
```

**Heartbeat**
```http
POST /heartbeat
Content-Type: application/json

{
  "name": "service-films",
  "port": 3001
}
```

### Gateway Routes

All requests go through the gateway:

```
GET    /api/films          → service-films
POST   /api/films          → service-films
GET    /api/genres         → service-films
POST   /api/horaires       → service-horaires
GET    /api/projections    → service-horaires
POST   /api/reservations   → service-reservations
GET    /api/reviews        → service-reviews
POST   /api/rooms          → service-salles
GET    /api/seats          → service-salles
GET    /api/users          → service-users
```

### Health Check Endpoints

Each service has a health check endpoint:

```http
GET /health
```

Response:
```json
{
  "success": true,
  "service": "service-films",
  "status": "healthy",
  "timestamp": "2024-12-03T10:30:00.000Z"
}
```

## 📊 Service Discovery Features

### Automatic Registration

When a microservice starts, it automatically registers with the Service Discovery:

```javascript
await registerService(SERVICE_NAME, PORT, VERSION);
```

### Graceful Shutdown

Services automatically unregister on shutdown:

```javascript
process.on('SIGTERM', async () => {
  await unregisterService(SERVICE_NAME, PORT);
});
```

### Service Status Tracking

The Service Discovery maintains:
- Service name
- Address and port
- Version
- Registration timestamp
- Last heartbeat
- Current status

## 🔄 Request Flow

1. **Client Request** → Entry Point (`http://localhost:3000/api/...`)
2. **Entry Point** → Forwards to Gateway (`http://localhost:5000/api/...`)
3. **Gateway** → Queries Service Discovery for target service
4. **Service Discovery** → Returns service address and port
5. **Gateway** → Routes request to appropriate microservice
6. **Microservice** → Processes request and returns response
7. **Gateway** → Returns response to Entry Point
8. **Entry Point** → Returns response to Client

## 🛠️ Development Tips

### Adding a New Microservice

1. Create service folder with standard structure
2. Add service registration code to `app.js` or `server.js`:

```javascript
const { registerService, unregisterService } = require('./utils/serviceRegistry');

const PORT = process.env.PORT || 3007;
const SERVICE_NAME = 'service-name';

const server = app.listen(PORT, async () => {
  console.log(`Service running on port ${PORT}`);
  await registerService(SERVICE_NAME, PORT, '1.0.0');
});

process.on('SIGTERM', async () => {
  await unregisterService(SERVICE_NAME, PORT);
  server.close();
});
```

3. Update gateway routes in `getway/gateway.js`:

```javascript
const serviceRoutes = {
  '/api/newservice': 'service-name',
  // ... other routes
};
```

4. Add service to `docker-compose.yml`

### Testing Services

**Check if Service Discovery is running**
```bash
curl http://localhost:4000/health
```

**Check registered services**
```bash
curl http://localhost:4000/services
```

**Check gateway health**
```bash
curl http://localhost:5000/health
```

**Test a service through gateway**
```bash
curl http://localhost:5000/api/films
```

**Test through entry point**
```bash
curl http://localhost:3000/api/films
```

## 📦 Package Dependencies

### Common Dependencies

All services use:
- `express`: Web framework
- `cors`: Cross-origin resource sharing
- `dotenv`: Environment variable management
- `mongoose`: MongoDB ODM (for data services)

### Gateway & Discovery Dependencies

- `axios`: HTTP client for inter-service communication

### Additional

- `nodemon`: Development hot-reload
- `morgan`: HTTP request logger

## 🔍 Monitoring

### View Service Status

```bash
curl http://localhost:4000/services | jq
```

### Check Service Health

```bash
curl http://localhost:3001/health  # Films
curl http://localhost:3002/health  # Horaires
curl http://localhost:3006/health  # Users
```

### View Logs

```bash
# Docker Compose
docker-compose logs service-films
docker-compose logs gateway
docker-compose logs service-discovery
```

## 🚨 Troubleshooting

### Service Not Registering

1. Check Service Discovery is running: `curl http://localhost:4000/health`
2. Check network connectivity
3. Verify `DISCOVERY_URL` environment variable

### Gateway Not Finding Service

1. Check service is registered: `curl http://localhost:4000/services`
2. Verify service name matches in `gateway.js` routes
3. Check service is actually running

### Port Already in Use

```bash
# Find and kill process on port
lsof -ti:3001 | xargs kill -9  # For Unix/Mac
netstat -ano | findstr :3001   # For Windows
```

## 📝 API Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

## 🔐 Security Considerations

- Implement authentication/authorization at Gateway level
- Validate all inputs at service boundaries
- Use HTTPS in production
- Implement rate limiting
- Add API key authentication

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Microservices Architecture](https://microservices.io/)
- [Service Discovery Pattern](https://microservices.io/patterns/service-registry.html)
- [Docker Documentation](https://docs.docker.com/)

## 👥 Contributors

Your Team

## 📄 License

MIT

---

**Last Updated**: December 3, 2025
