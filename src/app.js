const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');
const nodemailer = require('nodemailer');
const path = require('path');

// Charger les variables d'environnement
dotenv.config({ path: path.resolve(__dirname, '../.env') });
console.log('MONGO_URI:', process.env.MONGO_URI);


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

// Démarrage du serveur avec Socket.IO
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(` Serveur lancé sur le port ${PORT}`));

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
        console.error(' Erreur lors de l’envoi de l’email :', error);
    }
}

//testEmail();
