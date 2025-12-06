const { query, body, validationResult } = require('express-validator');

exports.validateSearchByTimeRange = [
  query('dateDebut')
    .notEmpty().withMessage('dateDebut est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  query('dateFin')
    .notEmpty().withMessage('dateFin est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  query('page').optional().isInt({ min: 1 }).withMessage('page doit être >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit entre 1 et 100'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  }
];

exports.validateAdvancedSearch = [
  body('dateDebut')
    .notEmpty().withMessage('dateDebut est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  body('dateFin')
    .notEmpty().withMessage('dateFin est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  body('heureDebut').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('heureFin').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('places_min').optional().isInt({ min: 0 }),
  body('places_max').optional().isInt({ min: 0 }),
  body('taux_occupation_min').optional().isInt({ min: 0, max: 100 }),
  body('taux_occupation_max').optional().isInt({ min: 0, max: 100 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  }
];

exports.validateSearchByDay = [
  query('jour')
    .notEmpty().withMessage('jour est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  }
];

exports.validateSearchByWeek = [
  query('dateDebut')
    .notEmpty().withMessage('dateDebut est obligatoire')
    .isISO8601().withMessage('Format date invalide'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  }
];