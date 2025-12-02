const PDFDocument = require('pdfkit');
const fs = require('fs');
const Room = require('../models/Room');
const Seat = require('../models/Seat');

exports.generateRoomStatsPDF = async (req, res) => {
  try {
    const rooms = await Room.find();
    const doc = new PDFDocument({ margin: 30, size: 'A4' });

    // Envoi directement le PDF dans la réponse
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=room_stats.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('Statistiques des salles', { align: 'center' });
    doc.moveDown();

    for (const room of rooms) {
      const seats = await Seat.find({ roomId: room._id });
      const totalSeats = seats.length;
      const serviceSeats = seats.filter(s => s.status === 'SERVICE').length;
      const reservedSeats = seats.filter(s => s.status === 'RESERVED').length;

      doc.fontSize(14).text(`Salle: ${room.name} | Block: ${room.block} | Etage: ${room.floor}`);
      doc.fontSize(12).text(`Capacité: ${room.capacity}`);
      doc.text(`Nombre de sièges: ${totalSeats}`);
      doc.text(`Sièges en service: ${serviceSeats}`);
      doc.text(`Sièges réservés: ${reservedSeats}`);
      doc.moveDown();
    }

    doc.end();

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
