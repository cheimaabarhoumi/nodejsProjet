const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
  idReservation: { type: String, required: true, unique: true },
  idUtilisateur: { type: String, required: true },
  idProjection: { type: String, required: true }, 
  dateReservation: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'CANCELLED'],
    default: 'PENDING'
  },
  montantTotal: { type: Number, required: true },
  nbTickets: { type: Number, required: true }
});

module.exports = mongoose.model('Reservation', ReservationSchema);
