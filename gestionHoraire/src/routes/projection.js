const express = require('express');
const router = express.Router();
const projectionController = require('../controllers/projectionController');

router.post('/', projectionController.createProjection);

router.get('/horaire/:horaireId', projectionController.getProjectionsByHoraire);

router.get('/date/:date', projectionController.getProjectionsByDate);

router.get('/:id', projectionController.getProjectionById);

router.put('/:id', projectionController.updateProjection);

router.delete('/:id', projectionController.deleteProjection);

router.get('/', projectionController.getAllProjections);

module.exports = router;