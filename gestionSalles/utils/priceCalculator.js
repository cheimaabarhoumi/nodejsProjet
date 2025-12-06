const Room = require('../models/Room');

const calculatePrice = async (roomId, seatType) => {
  const room = await Room.findById(roomId);
  if(!room) throw new Error('Room not found');

  switch(seatType){
    case 'VIP': return room.basePriceVIP || 0;
    case 'Normal': return room.basePriceNormal || 0;
    case 'Child': return room.basePriceChild || 0;
    case 'Student': return room.basePriceStudent || 0;
    default: return 0;
  }
}

module.exports = calculatePrice;
