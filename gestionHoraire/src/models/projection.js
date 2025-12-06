const mongoose = require('mongoose');

const projectionSchema = new mongoose.Schema({
  horaire_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Horaire',
    required: true
  },
  film_id: {
    type: String,
    required: true
  },
  salle_id: {
    type: String,
    required: true
  },
  film_titre: String,
  salle_numero: String,
  capacite: Number,
  places_disponibles: {
    type: Number,
    default: 0
  },
  av: {
    type: Boolean,
    required: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

projectionSchema.index({ horaire_id: 1, film_id: 1, salle_id: 1 }, { unique: true });

module.exports = mongoose.model('Projection', projectionSchema);