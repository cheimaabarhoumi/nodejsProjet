// src/routes/statsRoutes.js
const express = require('express');
const {
  getStatsForFilm,
  getTopFilms,
  getStatsForUser,
  createReviewStats,
  getAllReviewStats,
  getReviewStatsById,
  updateReviewStats,
  deleteReviewStats,
} = require('../controllers/statsController');

const router = express.Router();

// /api/review-stats/top
router.get('/review-stats/top', getTopFilms);

// /api/users/:userId/review-stats
router.get('/users/:userId/review-stats', getStatsForUser);

// GET /api/review-stats-entity
router.get('/review-stats', getAllReviewStats);

// GET /api/review-stats-entity/:id
router.get('/review-stats/getById/:id', getReviewStatsById);

// POST /api/review-stats-entity
router.post('/review-stats/create', createReviewStats);

// PUT /api/review-stats-entity/:id
router.put('/review-stats/update/:id', updateReviewStats);

// DELETE /api/review-stats-entity/:id
router.delete('/review-stats/delete/:id', deleteReviewStats);

// /api/review-stats/:filmId
router.get('/review-stats/:filmId', getStatsForFilm);

module.exports = router;
