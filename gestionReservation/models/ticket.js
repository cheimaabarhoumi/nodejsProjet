// models/ticket.js
const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
  idTicket: { type: String, required: true, unique: true },
  idReservation: { type: String, required: true },
  numeroPlace: { type: String, required: true },
  rang: { type: String },
  prix: { type: Number, required: true },
  etatTicket: { type: String, enum: ['VALID', 'USED', 'EXPIRED'], default: 'VALID' },
  typeTarif: { type: String, enum: ['normal', 'etudiant', 'enfant'], default: 'normal' }
});

module.exports = mongoose.model('Ticket', TicketSchema);
