const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');
const {
  validateSearchByTimeRange,
  validateAdvancedSearch,
  validateSearchByDay,
  validateSearchByWeek
} = require('../middleware/searchValidation');

// ✅ ROUTES SPÉCIFIQUES D'ABORD (AVANT les routes génériques)
router.get(
  '/export',
  validateSearchByTimeRange,
  searchController.exportSearchResults
);

router.get(
  '/time-range',
  validateSearchByTimeRange,
  searchController.searchByTimeRange
);

router.post(
  '/advanced',
  validateAdvancedSearch,
  searchController.advancedSearch
);

router.get(
  '/day',
  validateSearchByDay,
  searchController.searchByDay
);

router.get(
  '/week',
  validateSearchByWeek,
  searchController.searchByWeek
);

module.exports = router;