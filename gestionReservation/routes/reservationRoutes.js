// routes/reservationRoutes.js

const express = require('express');
const router = express.Router();

const {
  createReservation,
  getAllReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
  getTicketCountForReservation,
  getReservationsByDate,
  getReservationsSortedByNbTickets,
  compareReservationsByNbTickets,
  cancelReservation
} = require('../controller/reservationController');

const { validateReservation } = require('../middleware/validateReservation');


// 1) Créer une réservation (avec validation des données)
router.post('/', validateReservation, createReservation);



// 2) Récupérer toutes les réservations
router.get('/', getAllReservations);

// 3) Recherche par date
// GET http://localhost:3000/api/reservations/date/2025-01-10
router.get('/date/:dateReservation', getReservationsByDate);

// 4) Tri par nbTickets
// GET http://localhost:3000/api/reservations/sort/nbTickets/asc ou desc
router.get('/sort/nbTickets/:order', getReservationsSortedByNbTickets);

// 5) Comparaison min / max selon nbTickets
// GET http://localhost:3000/api/reservations/compare/nbTickets
router.get('/compare/nbTickets', compareReservationsByNbTickets);

// 6) Nombre de tickets réels d'une réservation
// GET http://localhost:3000/api/reservations/RES-001/tickets/count
router.get('/:idReservation/tickets/count', getTicketCountForReservation);

// 7) Annuler une réservation
// PUT http://localhost:3000/api/reservations/RES-001/cancel
router.put('/:idReservation/cancel', cancelReservation);


// 8) Récupérer une réservation par idReservation
router.get('/:idReservation', getReservationById);

// 9) Mettre à jour une réservation
router.put('/:idReservation', updateReservation);

// 10) Supprimer une réservation
router.delete('/:idReservation', deleteReservation);

module.exports = router;
