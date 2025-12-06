// src/controllers/statsController.js
const Review = require('../models/Review');
const ReviewStats = require('../models/ReviewStats');

// GET /api/review-stats/:filmId
// -> moyenne, nombre d'avis, distribution 1..5
async function getStatsForFilm(req, res) {
  try {
    const { filmId } = req.params;

    const baseStats = await ReviewStats.findOne({ filmId });

    const reviews = await Review.find({ filmId });
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    reviews.forEach((r) => {
      if (distribution[r.rating] != null) {
        distribution[r.rating] += 1;
      }
    });

    res.json({
      filmId,
      averageRating: baseStats ? baseStats.averageRating : 0,
      reviewCount: baseStats ? baseStats.reviewCount : 0,
      distribution,
    });
  } catch (err) {
    console.error('getStatsForFilm error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/review-stats/top?limit=10&minReviews=1
async function getTopFilms(req, res) {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const minReviews = parseInt(req.query.minReviews || '1', 10);

    const stats = await ReviewStats.find({
      reviewCount: { $gte: minReviews },
    })
      .sort({ averageRating: -1 })
      .limit(limit);

    res.json(stats);
  } catch (err) {
    console.error('getTopFilms error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/users/:userId/review-stats
async function getStatsForUser(req, res) {
  try {
    const { userId } = req.params;

    const reviews = await Review.find({ userId });

    if (reviews.length === 0) {
      return res.json({
        userId,
        reviewCount: 0,
        averageGivenRating: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      });
    }

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;

    reviews.forEach((r) => {
      sum += r.rating;
      if (distribution[r.rating] != null) {
        distribution[r.rating] += 1;
      }
    });

    const reviewCount = reviews.length;
    const averageGivenRating = sum / reviewCount;

    res.json({
      userId,
      reviewCount,
      averageGivenRating,
      distribution,
    });
  } catch (err) {
    console.error('getStatsForUser error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// POST /api/review-stats-entity
async function createReviewStats(req, res) {
  try {
    const { filmId, averageRating, reviewCount } = req.body;

    if (!filmId) {
      return res.status(400).json({ message: 'filmId is required' });
    }

    const stats = await ReviewStats.create({
      filmId,
      averageRating: averageRating ?? 0,
      reviewCount: reviewCount ?? 0,
    });

    res.status(201).json(stats);
  } catch (err) {
    console.error('createReviewStats error:', err);
    // if filmId is duplicated (unique), we’ll land here
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// GET /api/review-stats-entity
async function getAllReviewStats(req, res) {
  try {
    const statsList = await ReviewStats.find().sort({ filmId: 1 });
    res.json(statsList);
  } catch (err) {
    console.error('getAllReviewStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/review-stats-entity/:id
async function getReviewStatsById(req, res) {
  try {
    const { id } = req.params;
    const stats = await ReviewStats.findById(id);

    if (!stats) {
      return res.status(404).json({ message: 'ReviewStats not found' });
    }

    res.json(stats);
  } catch (err) {
    console.error('getReviewStatsById error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

// PUT /api/review-stats-entity/:id
async function updateReviewStats(req, res) {
  try {
    const { id } = req.params;
    const { filmId, averageRating, reviewCount } = req.body;

    const stats = await ReviewStats.findById(id);
    if (!stats) {
      return res.status(404).json({ message: 'ReviewStats not found' });
    }

    if (filmId != null) stats.filmId = filmId;
    if (averageRating != null) stats.averageRating = averageRating;
    if (reviewCount != null) stats.reviewCount = reviewCount;

    await stats.save();
    res.json(stats);
  } catch (err) {
    console.error('updateReviewStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

// DELETE /api/review-stats-entity/:id
async function deleteReviewStats(req, res) {
  try {
    const { id } = req.params;

    const stats = await ReviewStats.findById(id);
    if (!stats) {
      return res.status(404).json({ message: 'ReviewStats not found' });
    }

    await stats.deleteOne();
    res.json({ message: 'ReviewStats deleted' });
  } catch (err) {
    console.error('deleteReviewStats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  createReviewStats,
  getAllReviewStats,
  getReviewStatsById,
  updateReviewStats,
  deleteReviewStats,
  getStatsForFilm,
  getTopFilms,
  getStatsForUser,
};