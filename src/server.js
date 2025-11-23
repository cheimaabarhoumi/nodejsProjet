const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./database');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

db.connectDB();

const horaireRoutes = require('./routes/horaires');
const projectionRoutes = require('./routes/projection');

app.use('/api/horaires', horaireRoutes);
app.use('/api/projections', projectionRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Service horaires is running', timestamp: new Date() });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Erreur serveur', error: err.message });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(` démarré sur le port ${PORT}`);
  console.log(` URL: http://localhost:${PORT}`);
});

module.exports = app;