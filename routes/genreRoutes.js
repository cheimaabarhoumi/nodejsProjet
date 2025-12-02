const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/genreController');
const { validate } = require('../middl/validategenreone');
router.post('/', validate, ctrl.createGenre);
router.get('/', ctrl.getGenres);
router.get('/:id', ctrl.getGenre);
router.put('/:id', validate, ctrl.updateGenre);
router.delete('/:id', ctrl.deleteGenre);

module.exports = router;
