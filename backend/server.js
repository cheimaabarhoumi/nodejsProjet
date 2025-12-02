const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./db/connection');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/seats', require('./routes/seats'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
