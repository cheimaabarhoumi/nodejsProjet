const express = require('express');
const router = express.Router();
const horaireController = require('../controllers/horaireController');

router.post('/', horaireController.createHoraire);

router.get('/', horaireController.getAllHoraires);

router.get('/:id', horaireController.getHoraireById);

router.put('/:id', horaireController.updateHoraire);

router.delete('/:id', horaireController.deleteHoraire);

module.exports = router;