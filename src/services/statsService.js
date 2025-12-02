// src/services/statsService.js
const Review = require('../models/Review');
const ReviewStats = require('../models/ReviewStats');

async function recalculateStatsForFilm(filmId) {
  const reviews = await Review.find({ filmId });

  if (reviews.length === 0) {
    // S'il n'y a plus d'avis, on remet les stats à 0
    await ReviewStats.findOneAndUpdate(
      { filmId },
      { averageRating: 0, reviewCount: 0 },
      { upsert: true, new: true }
    );
    return;
  }

  const reviewCount = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = sum / reviewCount;

  await ReviewStats.findOneAndUpdate(
    { filmId },
    { averageRating, reviewCount },
    { upsert: true, new: true }
  );
}

module.exports = {
  recalculateStatsForFilm,
};
