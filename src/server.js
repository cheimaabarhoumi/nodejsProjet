const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./database');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  next();
});

db.connectDB();

const horaireRoutes = require('./routes/horaires');
const projectionRoutes = require('./routes/projection');
const searchRoutes = require('./routes/search');

app.use('/api/horaires', horaireRoutes);
app.use('/api/projections', projectionRoutes);
app.use('/api/search', searchRoutes);

app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'Service horaires est en ligne',
    timestamp: new Date(),
    version: '1.1.0'
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route non trouvée' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});

module.exports = app;