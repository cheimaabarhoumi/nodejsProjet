// middleware/validateReservation.js
const yup = require('yup');

// Schéma de validation pour un ticket dans la réservation
const ticketSchema = yup.object({
  numeroPlace: yup
    .string()
    .required('numeroPlace est obligatoire'),
  rang: yup
    .string()
    .notRequired(),
  typeTarif: yup
    .string()
    .oneOf(['normal', 'etudiant', 'enfant'], 'typeTarif doit être normal, etudiant ou enfant')
    .default('normal'),
  etatTicket: yup
    .string()
    .oneOf(['VALID', 'USED', 'EXPIRED'])
    .notRequired()
});

// Schéma de validation pour la réservation
const reservationSchema = yup.object({
  idReservation: yup
    .string()
    .required('idReservation est obligatoire'),
  idUtilisateur: yup
    .string()
    .required('idUtilisateur est obligatoire'),
  idProjection: yup
    .string()
    .required('idProjection est obligatoire'),
  dateReservation: yup
    .date()
    .typeError('dateReservation doit être une date valide')
    .required('dateReservation est obligatoire'),
  status: yup
    .string()
    .oneOf(['PENDING', 'CONFIRMED', 'CANCELLED'])
    .notRequired(),
  tickets: yup
    .array()
    .of(ticketSchema)
    .min(1, 'Il faut au moins un ticket dans la réservation')
    .required('Le tableau tickets est obligatoire')
});

// Middleware de validation
const validateReservation = async (req, res, next) => {
  try {
    await reservationSchema.validate(req.body, {
      abortEarly: false // pour avoir toutes les erreurs, pas seulement la première
    });
    next(); // tout est OK, on passe au controller
  } catch (error) {
    return res.status(400).json({
      message: 'Erreur de validation des données de la réservation',
      errors: error.errors // tableau de messages d’erreur
    });
  }
};

module.exports = { validateReservation };
