const mongoose = require('mongoose');

const SeatSchema = new mongoose.Schema({
  number: { type: Number, required: true },
  row: { type: String },
  seatType: { type: String, enum: ['VIP','Normal','Child','Student'], required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  price: { type: Number, required: true },

  // métier: état du siège
  status: {
    type: String,
    enum: ['SERVICE', 'OUT_OF_SERVICE', 'MAINTENANCE' , 'RESERVED'],
    default: 'SERVICE'
  }
}, { timestamps: true });

// métier: unicité d’un siège dans une salle
SeatSchema.index({ roomId: 1, number: 1 }, { unique: true });

module.exports = mongoose.model('Seat', SeatSchema);
