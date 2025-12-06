// controller/reservationController.js

const Reservation = require('../models/reservation');
const Ticket = require('../models/ticket');

// Fonction métier : typeTarif -> prix
function getPrixFromTypeTarif(typeTarif) {
  switch (typeTarif) {
    case 'etudiant':
      return 8;
    case 'enfant':
      return 5;
    case 'normal':
    default:
      return 15;
  }
}

// CREATE : créer une réservation + tickets automatiques avec plusieurs tarifs
const createReservation = async (req, res) => {
  try {
    const {
      idReservation,
      idUtilisateur,
      idProjection,
      dateReservation,
      status,
      tickets // 👈 on reçoit un tableau de tickets
    } = req.body;

    // Vérifications de base
    if (!idReservation || !idUtilisateur || !idProjection || !Array.isArray(tickets) || tickets.length === 0) {
      return res.status(400).json({
        message:
          "Champs obligatoires : idReservation, idUtilisateur, idProjection, et un tableau 'tickets' non vide"
      });
    }

    // 1️⃣ Calcul du nbTickets
    const nbTickets = tickets.length;

    // 2️⃣ Calcul du prix de chaque ticket et du montant total
    let montantTotal = 0;
    const ticketsToInsert = [];

    tickets.forEach((t, index) => {
      const typeTarif = t.typeTarif || 'normal';
      const prix = getPrixFromTypeTarif(typeTarif);

      montantTotal += prix;

      ticketsToInsert.push({
        idTicket: `${idReservation}-T${index + 1}`, // ex: RES-001-T1
        idReservation: idReservation,
        numeroPlace: t.numeroPlace || `AUTO-${index + 1}`,
        rang: t.rang || 'AUTO',
        prix: prix,                // 💰 calculé en fonction de typeTarif
        etatTicket: t.etatTicket || 'VALID',
        typeTarif: typeTarif
      });
    });

    // 3️⃣ Sauvegarde de la réservation avec nbTickets + montantTotal calculés
    const reservation = new Reservation({
      idReservation,
      idUtilisateur,
      idProjection,
      dateReservation,
      status,
      montantTotal,
      nbTickets
    });

    const savedReservation = await reservation.save();

    // 4️⃣ Insertion des tickets générés
    const createdTickets = await Ticket.insertMany(ticketsToInsert);

    return res.status(201).json({
      reservation: savedReservation,
      tickets: createdTickets
    });
  } catch (error) {
    console.error('Erreur création reservation :', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'idReservation existe déjà' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// READ ALL
const getAllReservations = async (req, res) => {
  try {
    const data = await Reservation.find();
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// READ ONE
const getReservationById = async (req, res) => {
  try {
    const reservation = await Reservation.findOne({
      idReservation: req.params.idReservation
    });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation non trouvée' });
    }

    res.json(reservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// UPDATE
const updateReservation = async (req, res) => {
  try {
    const updated = await Reservation.findOneAndUpdate(
      { idReservation: req.params.idReservation },
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Reservation non trouvée' });
    }

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// DELETE (avec suppression tickets)
const deleteReservation = async (req, res) => {
  try {
    const { idReservation } = req.params;

    const deleted = await Reservation.findOneAndDelete({ idReservation });

    if (!deleted) {
      return res.status(404).json({ message: 'Reservation non trouvée' });
    }

    await Ticket.deleteMany({ idReservation });

    res.json({ message: 'Reservation et tickets supprimés' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 1) Compter les tickets d'une réservation
const getTicketCountForReservation = async (req, res) => {
  try {
    const { idReservation } = req.params;
    const count = await Ticket.countDocuments({ idReservation });
    res.json({ idReservation, ticketCount: count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 2) Rechercher des réservations par date (YYYY-MM-DD dans l'URL)
const getReservationsByDate = async (req, res) => {
  try {
    const { dateReservation } = req.params; // ex: 2025-01-10

    const date = new Date(dateReservation);
    if (isNaN(date.getTime())) {
      return res
        .status(400)
        .json({ message: 'Format de date invalide (attendu : YYYY-MM-DD)' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const reservations = await Reservation.find({
      dateReservation: { $gte: startOfDay, $lte: endOfDay }
    });

    res.json(reservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 3) Trier les réservations selon nbTickets (asc ou desc)
const getReservationsSortedByNbTickets = async (req, res) => {
  try {
    const { order } = req.params; // 'asc' ou 'desc'
    const sortOrder = order === 'desc' ? -1 : 1;

    const reservations = await Reservation.find().sort({ nbTickets: sortOrder });
    res.json(reservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 4) Comparer les réservations selon nbTickets (min & max)
const compareReservationsByNbTickets = async (req, res) => {
  try {
    const max = await Reservation.findOne().sort({ nbTickets: -1 });
    const min = await Reservation.findOne().sort({ nbTickets: 1 });

    res.json({
      maxNbTickets: max,
      minNbTickets: min
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 5) Annuler une réservation (status + tickets expirés)
const cancelReservation = async (req, res) => {
  try {
    const { idReservation } = req.params;

    const reservation = await Reservation.findOne({ idReservation });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation non trouvée' });
    }

    if (reservation.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Reservation déjà annulée' });
    }

    reservation.status = 'CANCELLED';
    await reservation.save();

    await Ticket.updateMany({ idReservation }, { etatTicket: 'EXPIRED' });

    res.json({
      message: 'Réservation annulée, tickets expirés',
      reservation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

module.exports = {
  createReservation,
  getAllReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
  getTicketCountForReservation,
  getReservationsByDate,
  getReservationsSortedByNbTickets,
  compareReservationsByNbTickets,
  cancelReservation
};
