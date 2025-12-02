const mongoose = require('mongoose');

const filmSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  durationMinutes: { type: Number, required: true, min: 0 },
  description: { type: String, default: '' },
  genre: { type: mongoose.Schema.Types.ObjectId, ref: 'Genre', required: true },
  releaseDate: { type: Date },
  director: { type: String },
  rating: { type: Number, min: 0, max: 10 },
    isFavorite: { type: Boolean, default: false },   // film marqué comme favori
  inWatchlist: { type: Boolean, default: false },  // film à voir (watchlist)
  createdAt: { type: Date, default: Date.now }
  
  
});

module.exports = mongoose.model('Film', filmSchema);
