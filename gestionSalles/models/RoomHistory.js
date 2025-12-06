const mongoose = require('mongoose');

const RoomHistorySchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  modifiedAt: { type: Date, default: Date.now },
  before: { type: Object, required: true },
  after: { type: Object, required: true }
});

module.exports = mongoose.model('RoomHistory', RoomHistorySchema);
