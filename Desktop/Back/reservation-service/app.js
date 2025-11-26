const express = require('express');
const connectDB = require('./config/db'); // connexion à MongoDB

// Import des routes
const reservationRoutes = require('./routes/reservationRoutes');
const ticketRoutes = require('./routes/ticketRoutes');

const app = express();

// Middleware pour lire le JSON
app.use(express.json());

// Connexion à la base MongoDB
connectDB();

// Routes principales
app.use('/api/reservations', reservationRoutes);
app.use('/api/tickets', ticketRoutes);

// Route test pour vérifier que le serveur tourne
app.get('/', (req, res) => {
  res.send('Microservice Reservations & Tickets Fonctionnel !');
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
