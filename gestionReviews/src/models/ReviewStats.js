// src/models/ReviewStats.js
const mongoose = require('mongoose');

const reviewStatsSchema = new mongoose.Schema(
  {
    filmId: {
      type: String,
      required: true,
      unique: true,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ReviewStats', reviewStatsSchema);