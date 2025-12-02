const Seat = require('../models/Seat');
const calculatePrice = require('../utils/priceCalculator');
const Room = require('../models/Room');
const allowedStatuses = ['SERVICE', 'OUT_OF_SERVICE', 'MAINTENANCE', 'RESERVED'];

exports.getAllSeats = async (req, res) => {
  try {
    let query = {};

    if (req.query.seatType) query.seatType = req.query.seatType;

    if (req.query.roomType) {
      const rooms = await Room.find({ roomType: req.query.roomType });
      query.roomId = { $in: rooms.map(r => r._id) };
    }

    if (req.query.maxPrice) query.price = { $lte: parseFloat(req.query.maxPrice) };

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { number: parseInt(req.query.search) || -1 }, 
        { row: searchRegex }                          
      ];
    }

    let sortOption = {};
    if (req.query.sortPrice) {
      if (req.query.sortPrice.toLowerCase() === 'asc') sortOption.price = 1;
      else if (req.query.sortPrice.toLowerCase() === 'desc') sortOption.price = -1;
    }

    const seats = await Seat.find(query).populate('roomId').sort(sortOption);
    res.json(seats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getSeatById = async (req,res) => {
  try{
    const seat = await Seat.findById(req.params.id).populate('roomId');
    if(!seat) return res.status(404).json({message:'Seat not found'});
    res.json(seat);
  }catch(err){
    res.status(500).json({message: err.message});
  }
};

exports.createSeat = async (req,res) => {
  try{
    const price = await calculatePrice(req.body.roomId, req.body.seatType);

    const seat = new Seat({...req.body, price});
    const newSeat = await seat.save();

    res.status(201).json(newSeat);

  }catch(err){
    res.status(400).json({message: err.message});
  }
};

exports.updateSeat = async (req, res) => {
  try {
    // Validate status
    if (req.body.status && !allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: `Invalid status: ${req.body.status}` });
    }

    // Recalculate price if seatType or roomId is being updated
    if (req.body.seatType || req.body.roomId) {
      const price = await calculatePrice(
        req.body.roomId || req.body.roomId,
        req.body.seatType || req.body.seatType
      );
      req.body.price = price;
    }

    // Update seat with validators enabled
    const updated = await Seat.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: 'Seat not found' });

    res.json(updated);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


exports.deleteSeat = async (req,res) => {
  try{
    await Seat.findByIdAndDelete(req.params.id);
    res.json({message:'Seat deleted'});

  }catch(err){
    res.status(500).json({message: err.message});
  }
};


// lister uniquement sièges en service
exports.getAvailableSeats = async (req,res) => {
  try{
    const seats = await Seat.find({ status: 'SERVICE' });
    res.json(seats);
  }catch(err){
    res.status(500).json({message: err.message});
  }
};

exports.getAllSeats = async (req, res) => {
  try {
    let query = {};

    if (req.query.seatType) query.seatType = req.query.seatType;

    if (req.query.roomType) {
      const rooms = await Room.find({ roomType: req.query.roomType });
      query.roomId = { $in: rooms.map(r => r._id) };
    }

    if (req.query.maxPrice) query.price = { $lte: parseFloat(req.query.maxPrice) };

    // Tri
    let sortOption = {};
    if (req.query.sortPrice) {
      if (req.query.sortPrice.toLowerCase() === 'asc') sortOption.price = 1;
      else if (req.query.sortPrice.toLowerCase() === 'desc') sortOption.price = -1;
    }

    const seats = await Seat.find(query).populate('roomId').sort(sortOption);
    res.json(seats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

