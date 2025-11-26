// controller/ticketController.js

const Ticket = require('../models/ticket');
const Reservation = require('../models/reservation');

// CREATE : créer un nouveau ticket
// CREATE : créer un nouveau ticket
const createTicket = async (req, res) => {
  try {
    const {
      idTicket,
      idReservation,
      numeroPlace,
      rang,
      prix,
      etatTicket,
      typeTarif
    } = req.body;

    // Vérification basique des champs obligatoires
    if (!idTicket || !idReservation || !numeroPlace || !prix) {
      return res.status(400).json({
        message: 'Champs obligatoires manquants (idTicket, idReservation, numeroPlace, prix)'
      });
    }

    // ✅ Vérifier que la réservation existe
    const reservation = await Reservation.findOne({ idReservation });
    if (!reservation) {
      return res.status(400).json({
        message: `Aucune réservation trouvée avec idReservation = ${idReservation}`
      });
    }

    const ticket = new Ticket({
      idTicket,
      idReservation,
      numeroPlace,
      rang,
      prix,
      etatTicket,
      typeTarif
    });

    const savedTicket = await ticket.save();
    res.status(201).json(savedTicket);
  } catch (error) {
    console.error('Erreur création ticket :', error);
    // Gestion des doublons de idTicket
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'idTicket existe déjà (doublon)'
      });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
};


// READ : tous les tickets
const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find();
    res.json(tickets);
  } catch (error) {
    console.error('Erreur getAllTickets :', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// READ : un ticket par idTicket
const getTicketById = async (req, res) => {
  try {
    const { idTicket } = req.params;
    const ticket = await Ticket.findOne({ idTicket });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    res.json(ticket);
  } catch (error) {
    console.error('Erreur getTicketById :', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// READ : tous les tickets d'une réservation donnée
const getTicketsByReservation = async (req, res) => {
  try {
    const { idReservation } = req.params;
    const tickets = await Ticket.find({ idReservation });

    res.json(tickets);
  } catch (error) {
    console.error('Erreur getTicketsByReservation :', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// UPDATE : modifier un ticket
const updateTicket = async (req, res) => {
  try {
    const { idTicket } = req.params;

    const updated = await Ticket.findOneAndUpdate(
      { idTicket },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Erreur updateTicket :', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// DELETE : supprimer un ticket
const deleteTicket = async (req, res) => {
  try {
    const { idTicket } = req.params;

    const deleted = await Ticket.findOneAndDelete({ idTicket });

    if (!deleted) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    res.json({ message: 'Ticket supprimé avec succès' });
  } catch (error) {
    console.error('Erreur deleteTicket :', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Statistiques : nombre total de tickets par typeTarif
const getTicketStatsByTarif = async (req, res) => {
  try {
    const stats = await Ticket.aggregate([
      {
        $group: {
          _id: "$typeTarif",
          count: { $sum: 1 }
        }
      }
    ]);

    // Transformer l'aggregation en format simple { normal: 10, etudiant: 5, enfant: 2 }
    const formatted = {};
    stats.forEach(entry => {
      formatted[entry._id] = entry.count;
    });

    res.json(formatted);

  } catch (error) {
    console.error("Erreur stats types tarif :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};


module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  getTicketsByReservation,
  updateTicket,
  deleteTicket,
  getTicketStatsByTarif
};
