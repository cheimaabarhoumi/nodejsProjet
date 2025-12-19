// src/config/db.js
const mongoose = require('mongoose');

async function connectDB() {
  try {
   const uri = process.env.MONGO_URI ||'mongodb://admin:admin123@mongodb:27017/cinema?authSource=admin'; // nom de base au choix

    await mongoose.connect(uri);
    console.log(' MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;