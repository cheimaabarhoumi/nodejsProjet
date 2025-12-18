const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const axios = require('axios');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');
const nodemailer = require('nodemailer');
const path = require('path');

// Charger les variables d'environnement
dotenv.config({ path: path.resolve(__dirname, '../.env') });
console.log('MONGO_URI:', process.env.MONGO_URI);

// Service configuration
const PORT = process.env.PORT || 3006;
const SERVICE_NAME = 'service-users';
const DISCOVERY_URL = process.env.DISCOVERY_URL || 'http://localhost:4000';

// Connexion à la base MongoDB
connectDB();

// Initialiser Express
const app = express();
app.use(cors());
app.use(express.json()); // permet de lire le JSON dans les requêtes

// Route test
app.get('/', (req, res) => {
    res.send('Bienvenue dans le service utilisateurs ');
});

// Routes des utilisateurs
app.use('/api/users', userRoutes);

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

// Démarrage du serveur avec Socket.IO
const server = app.listen(PORT, async () => {
    console.log(`[START] ${SERVICE_NAME} running on port ${PORT}`);
    await registerService();
});

// Socket.IO
const io = require('socket.io')(server, {
    cors: { origin: '*' }  // autoriser toutes les connexions pour test
});

io.connectedUsers = new Map();

// Partager l'instance io avec les contrôleurs
const { setSocketIo } = require('./controllers/usersController');
setSocketIo(io);



// Stocker uniquement les utilisateurs authentifiés
const connectedUsers = new Map();

io.on('connection', (socket) => {
    socket.on('login', (userId) => {
        connectedUsers.set(userId, socket.id);
        console.log('Utilisateur connecté :', userId);
        console.log("Map des utilisateurs authentifiés :", Array.from(connectedUsers.keys()));

        io.emit('stats', { connectedUsers: connectedUsers.size });
    });

    // Quand un socket se déconnecte
    socket.on('disconnect', () => {
        // Retirer l'utilisateur si c'est lui
        for (let [userId, id] of connectedUsers) {
            if (id === socket.id) {
                connectedUsers.delete(userId);
                console.log('Utilisateur déconnecté :', userId);
                break;

            }
        }

        console.log("Map des utilisateurs authentifiés :", Array.from(connectedUsers.keys()));

        io.emit('stats', { connectedUsers: connectedUsers.size });
    });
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

// Test d'envoi d'email 
async function testEmail() {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: 'Test Email ',
            text: 'Ceci est un email de test depuis ton projet Node.js ',
        });

        console.log(' Email envoyé avec succès :', info.response);
    } catch (error) {
        console.error('[ERROR] Email sending error:', error);
    }
}

//testEmail();
