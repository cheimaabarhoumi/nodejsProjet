require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const filmRoutes = require('./routes/filmRoutes');
const genreRoutes = require('./routes/genreRoutes');
const statsRoutes = require('./routes/statsRoutes');
const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/genres', genreRoutes);
app.use('/api/films', filmRoutes);
app.use('/api/stats', statsRoutes);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
