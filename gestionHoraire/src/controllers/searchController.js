const searchService = require('../services/searchService');
const fs = require('fs');
const path = require('path');


const downloadDir = path.join(__dirname, '../downloads');

exports.searchByTimeRange = async (req, res, next) => {
  try {
    const { dateDebut, dateFin, salle_id, film_id, film_titre, page = 1, limit = 10 } = req.query;

    const filtres = {};
    if (salle_id) filtres.salle_id = salle_id;
    if (film_id) filtres.film_id = film_id;
    if (film_titre) filtres.film_titre = film_titre;

    const result = await searchService.searchProjectionsWithPagination(
      dateDebut,
      dateFin,
      filtres,
      parseInt(page),
      parseInt(limit)
    );

    console.log(`[SEARCH BY TIME RANGE] Success - Found ${result.total} projections between ${dateDebut} and ${dateFin}`);
    res.json(result);
  } catch (error) {
    console.error(`[SEARCH BY TIME RANGE] Error - ${error.message}`);
    next(error);
  }
};

exports.advancedSearch = async (req, res, next) => {
  try {
    const criteria = req.body;
    const result = await searchService.advancedSearch(criteria);
    console.log(`[ADVANCED SEARCH] Success - Found ${result.data?.length || 0} projections with filters`);
    res.json(result);
  } catch (error) {
    console.error(`[ADVANCED SEARCH] Error - ${error.message}`);
    next(error);
  }
};

exports.searchByDay = async (req, res, next) => {
  try {
    const { jour } = req.query;
    const result = await searchService.searchByDay(jour);
    console.log(`[SEARCH BY DAY] Success - Found ${result.length} projections for ${jour}`);
    res.json(result);
  } catch (error) {
    console.error(`[SEARCH BY DAY] Error - ${error.message}`);
    next(error);
  }
};

exports.searchByWeek = async (req, res, next) => {
  try {
    const { dateDebut } = req.query;
    const result = await searchService.searchByWeek(dateDebut);
    console.log(`[SEARCH BY WEEK] Success - Found ${result.length} projections for the week starting ${dateDebut}`);
    res.json(result);
  } catch (error) {
    console.error(`[SEARCH BY WEEK] Error - ${error.message}`);
    next(error);
  }
};

exports.exportSearchResults = async (req, res, next) => {
  try {
    const { dateDebut, dateFin, salle_id, film_id, film_titre, format = 'json' } = req.query;

    
    if (!dateDebut || !dateFin) {
      console.log('[EXPORT SEARCH] Error - Missing required parameters');
      return res.status(400).json({
        success: false,
        message: 'dateDebut et dateFin sont obligatoires'
      });
    }

    
    const filtres = {};
    if (salle_id) filtres.salle_id = salle_id;
    if (film_id) filtres.film_id = film_id;
    if (film_titre) filtres.film_titre = film_titre;

    
    const projections = await searchService.searchProjectionsByTimeRange(
      dateDebut,
      dateFin,
      filtres
    );

    
    if (!projections || projections.length === 0) {
      console.log(`[EXPORT SEARCH] Error - No projections found between ${dateDebut} and ${dateFin}`);
      return res.status(404).json({
        success: false,
        message: 'Aucune projection trouvée pour la période spécifiée'
      });
    }

   
    if (format.toLowerCase() === 'csv') {
      const filename = `projections_${dateDebut}_${dateFin}.csv`;
      const filepath = path.join(downloadDir, filename);
      
      const csv = searchService.exportToCSV(projections);
      
      
      fs.writeFileSync(filepath, '\uFEFF' + csv, 'utf-8');
      
      
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      console.log(`[EXPORT SEARCH] Success - CSV exported: ${filename} (${projections.length} projections)`);
      res.send('\uFEFF' + csv); 
    }
    
    else {
      const filename = `projections_${dateDebut}_${dateFin}.json`;
      const filepath = path.join(downloadDir, filename);
      
      const json = searchService.exportToJSON(projections);
      
     
      fs.writeFileSync(filepath, json, 'utf-8');
      
      
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      
      console.log(`[EXPORT SEARCH] Success - JSON exported: ${filename} (${projections.length} projections)`);
      res.send(json);
    }

  } catch (error) {
    console.error(`[EXPORT SEARCH] Error - ${error.message}`);
    next(error);
  }
};