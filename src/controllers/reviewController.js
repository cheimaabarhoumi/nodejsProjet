// src/controllers/reviewController.js
const Review = require('../models/Review');
const { recalculateStatsForFilm } = require('../services/statsService');

// POST /api/reviews
async function createReview(req, res) {
  try {
    const { filmId, userId, rating, comment } = req.body;

    if (!filmId || !userId || rating == null) {
      return res.status(400).json({
        message: 'filmId, userId et rating sont obligatoires',
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: 'rating doit être entre 1 et 5',
      });
    }

    const review = await Review.create({
      filmId,
      userId,
      rating,
      comment,
    });

    // mettre à jour les stats pour ce film
    await recalculateStatsForFilm(filmId);

    res.status(201).json(review);
  } catch (err) {
    console.error('createReview error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/reviews?filmId=...
async function getReviews(req, res) {
  try {
    const { filmId } = req.query;

    const filter = {};
    if (filmId) {
      filter.filmId = filmId;
    }

    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.error('getReviews error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// PUT /api/reviews/:id
async function updateReview(req, res) {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (rating != null && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        message: 'rating doit être entre 1 et 5',
      });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Avis non trouvé' });
    }

    if (rating != null) review.rating = rating;
    if (comment != null) review.comment = comment;

    await review.save();

    await recalculateStatsForFilm(review.filmId);

    res.json(review);
  } catch (err) {
    console.error('updateReview error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// DELETE /api/reviews/:id
async function deleteReview(req, res) {
  try {
    const { id } = req.params;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Avis non trouvé' });
    }

    const filmId = review.filmId;

    await review.deleteOne();

    await recalculateStatsForFilm(filmId);

    res.json({ message: 'Avis supprimé' });
  } catch (err) {
    console.error('deleteReview error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
};
