const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/filmController');
const { validate } = require('../middl/validatefilmone');
const { validateUpdate } = require('../middl/validatefilmupdate');

// ⭐ Routes spéciales (doivent être AVANT /:id)
router.get('/search', ctrl.searchAndFilter);
router.get('/recent', ctrl.getRecentFilms);         // Films récents
router.get('/oldest', ctrl.getOldestFilms);         // Films les plus anciens
router.get('/favorites', ctrl.getFavoriteFilms);    // Liste des favoris
router.get('/watchlist', ctrl.getWatchlistFilms);   // Liste watchlist
router.get('/:id/similar', ctrl.getSimilarFilms);   // Films similaires
router.post('/:id/favorite', ctrl.markAsFavorite);  // Marquer favori / retirer
router.post('/:id/watchlist', ctrl.addToWatchlist); // Ajouter / retirer watchlist

// ⭐ Routes CRUD classiques
router.post('/', validate, ctrl.createFilm);
router.get('/', ctrl.getFilms);
router.get('/:id', ctrl.getFilm);
router.put('/:id', validateUpdate, ctrl.updateFilm);
router.delete('/:id', ctrl.deleteFilm);

module.exports = router;
