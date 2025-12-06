const Room = require('../models/Room');
const Seat = require('../models/Seat');
const RoomHistory = require('../models/RoomHistory'); // Ajouter le modèle historique

// GET all rooms avec filtres, tri et recherche
exports.getAllRooms = async (req, res) => {
  try {
    let query = {};
    if (req.query.roomType) query.roomType = req.query.roomType;
    if (req.query.name) query.name = { $regex: req.query.name, $options: 'i' };
    if (req.query.minCapacity) query.capacity = { $gte: parseInt(req.query.minCapacity) };
    if (req.query.maxCapacity) {
      query.capacity = query.capacity || {};
      query.capacity.$lte = parseInt(req.query.maxCapacity);
    }

    let roomsQuery = Room.find(query);
    if (req.query.sort) {
      const [field, order] = req.query.sort.split(':');
      roomsQuery = roomsQuery.sort({ [field]: order === 'desc' ? -1 : 1 });
    }

    const rooms = await roomsQuery;
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET room by ID
exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE new room
exports.createRoom = async (req, res) => {
  try {
    const room = new Room(req.body);
    const newRoom = await room.save();
    res.status(201).json(newRoom);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// UPDATE room avec historique
exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const before = room.toObject(); // état avant modification

    Object.assign(room, req.body);
    const updated = await room.save();

    // Enregistrer l'historique
    const history = new RoomHistory({
      roomId: updated._id,
      before,
      after: updated.toObject()
    });
    await history.save();

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE room (protégé si des sièges existent)
exports.deleteRoom = async (req, res) => {
  try {
    const seatsCount = await Seat.countDocuments({ roomId: req.params.id });
    if (seatsCount > 0) {
      return res.status(400).json({ message: 'Cannot delete room because it contains seats' });
    }
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET historique d'une salle
exports.getRoomHistory = async (req, res) => {
  try {
    const history = await RoomHistory.find({ roomId: req.params.id }).sort({ modifiedAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
