const express = require('express');
const router = express.Router();
const statsCtrl = require('../controllers/statsController');

// Nombre total de films par genre
router.get('/films-per-genre', statsCtrl.filmsPerGenre);

// Film le mieux noté de chaque genre
router.get('/best-film-per-genre', statsCtrl.bestFilmPerGenre);

// Durée moyenne des films par genre
router.get('/average-duration-by-genre', statsCtrl.averageDurationByGenre);

// Top N des films les mieux notés (N = query ?limit=)
router.get('/top-rated', statsCtrl.topRatedFilms);

// Nombre de films par réalisateur
router.get('/films-by-director', statsCtrl.filmsByDirector);

// Films par année
router.get('/films-by-year', statsCtrl.filmsByYear);

// Films par année / mois
router.get('/films-by-year-month', statsCtrl.filmsByYearMonth);

// Genre le plus populaire
router.get('/most-popular-genre', statsCtrl.mostPopularGenre);

module.exports = router;
