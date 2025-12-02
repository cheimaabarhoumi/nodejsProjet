const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  block: { type: String, required: true },
  capacity: { type: Number, required: true },
  roomType: { type: String, required: true },
  basePriceVIP: { type: Number },
  basePriceNormal: { type: Number },
  basePriceChild: { type: Number },
  basePriceStudent: { type: Number },
  floor: { type: Number },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Room', RoomSchema);
