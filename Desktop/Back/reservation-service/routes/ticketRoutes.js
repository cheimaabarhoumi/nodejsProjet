const express = require('express');
const router = express.Router();

const {
  createTicket,
  getAllTickets,
  getTicketById,
  getTicketsByReservation,
  updateTicket,
  deleteTicket,
  getTicketStatsByTarif
} = require('../controller/ticketController');

// POST http://localhost:3000/api/tickets
router.post('/', createTicket);

// GET http://localhost:3000/api/tickets
router.get('/', getAllTickets);

// GET http://localhost:3000/api/tickets/stats/tarifs
router.get('/stats/tarifs', getTicketStatsByTarif);

// GET http://localhost:3000/api/tickets/reservation/:idReservation
router.get('/reservation/:idReservation', getTicketsByReservation);

// GET http://localhost:3000/api/tickets/:idTicket
router.get('/:idTicket', getTicketById);

// PUT http://localhost:3000/api/tickets/:idTicket
router.put('/:idTicket', updateTicket);

// DELETE http://localhost:3000/api/tickets/:idTicket
router.delete('/:idTicket', deleteTicket);

module.exports = router;
