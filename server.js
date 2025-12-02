// server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./src/config/db');
const reviewRoutes = require('./src/routes/reviewRoutes');
const statsRoutes = require('./src/routes/statsRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'reviews' });
});

// Routes
app.use('/api/reviews', reviewRoutes);
app.use('/api', statsRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(` Reviews service running on port ${PORT}`);
  });
});