const Projection = require('../models/projection');
const Horaire = require('../models/Horaire');

class SearchService {

  async searchProjectionsByTimeRange(dateDebut, dateFin, filtres = {}) {
    try {
      const startDate = new Date(dateDebut);
      const endDate = new Date(dateFin);

      if (startDate >= endDate) {
        throw new Error('La date de début doit être antérieure à la date de fin');
      }


      const horaires = await Horaire.find({
        date: {
          $gte: startDate,
          $lte: endDate
        }
      }).sort({ date: 1, heure: 1 });

      if (horaires.length === 0) {

        return [];
      }

      const filterProjection = {
        horaire_id: { $in: horaires.map(h => h._id) }
      };

      if (filtres.salle_id) {
        filterProjection.salle_id = filtres.salle_id;
      }

      if (filtres.film_id) {
        filterProjection.film_id = filtres.film_id;
      }

      if (filtres.film_titre) {
        filterProjection.film_titre = { $regex: filtres.film_titre, $options: 'i' };
      }

      const projections = await Projection.find(filterProjection)
        .populate({
          path: 'horaire_id',
          select: 'heure date'
        })
        .lean();

      const projectionsEnrichies = projections.map(proj => ({
        ...proj,
        date: proj.horaire_id.date,
        heure: proj.horaire_id.heure,
        datetime: new Date(`${proj.horaire_id.date.toISOString().split('T')[0]}T${proj.horaire_id.heure}`),
        taux_occupation: ((proj.capacite - proj.places_disponibles) / proj.capacite * 100).toFixed(2) + '%'
      }));

      return projectionsEnrichies;
    } catch (error) {
      console.error(`[SEARCH PROJECTIONS] Error - ${error.message}`);
      throw error;
    }
  }

  async searchProjectionsWithPagination(dateDebut, dateFin, filtres = {}, page = 1, limit = 10) {
    try {
      const projections = await this.searchProjectionsByTimeRange(dateDebut, dateFin, filtres);

      const skip = (page - 1) * limit;
      const paginatedResults = projections.slice(skip, skip + limit);

      return {
        success: true,
        data: paginatedResults,
        pagination: {
          total: projections.length,
          page,
          limit,
          pages: Math.ceil(projections.length / limit),
          hasNextPage: skip + limit < projections.length,
          hasPrevPage: page > 1
        },
        periode: {
          debut: dateDebut,
          fin: dateFin
        }
      };
    } catch (error) {
      console.error(`[SEARCH WITH PAGINATION] Error - ${error.message}`);
      throw error;
    }
  }

  async advancedSearch(criteria = {}) {
    try {
      const {
        dateDebut,
        dateFin,
        salle_id,
        film_id,
        film_titre,
        heureDebut,
        heureFin,
        places_min,
        places_max,
        taux_occupation_min,
        taux_occupation_max,
        sortBy = 'date',
        order = 1
      } = criteria;

      if (!dateDebut || !dateFin) {
        throw new Error('dateDebut et dateFin sont obligatoires');
      }

      const startDate = new Date(dateDebut);
      const endDate = new Date(dateFin);

      const horaireFilter = {
        date: {
          $gte: startDate,
          $lte: endDate
        }
      };

      const horaires = await Horaire.find(horaireFilter).lean();

      const projectionFilter = {
        horaire_id: { $in: horaires.map(h => h._id) }
      };

      if (salle_id) projectionFilter.salle_id = salle_id;
      if (film_id) projectionFilter.film_id = film_id;
      if (film_titre) projectionFilter.film_titre = { $regex: film_titre, $options: 'i' };

      if (places_min || places_max) {
        projectionFilter.places_disponibles = {};
        if (places_min) projectionFilter.places_disponibles.$gte = places_min;
        if (places_max) projectionFilter.places_disponibles.$lte = places_max;
      }

      let projections = await Projection.find(projectionFilter)
        .populate({
          path: 'horaire_id',
          select: 'heure date'
        })
        .lean();

      projections = projections
        .filter(proj => {
          if (heureDebut && proj.horaire_id.heure < heureDebut) return false;
          if (heureFin && proj.horaire_id.heure > heureFin) return false;

          const tauxOccupation = (proj.capacite - proj.places_disponibles) / proj.capacite * 100;
          if (taux_occupation_min && tauxOccupation < taux_occupation_min) return false;
          if (taux_occupation_max && tauxOccupation > taux_occupation_max) return false;

          return true;
        })
        .map(proj => ({
          ...proj,
          date: proj.horaire_id.date,
          heure: proj.horaire_id.heure,
          taux_occupation: ((proj.capacite - proj.places_disponibles) / proj.capacite * 100).toFixed(2)
        }));

      const sortMap = {
        'date': (a, b) => new Date(a.date) - new Date(b.date),
        'heure': (a, b) => a.heure.localeCompare(b.heure),
        'places': (a, b) => a.places_disponibles - b.places_disponibles,
        'taux': (a, b) => parseFloat(b.taux_occupation) - parseFloat(a.taux_occupation)
      };

      if (sortMap[sortBy]) {
        projections.sort((a, b) => {
          const result = sortMap[sortBy](a, b);
          return order === -1 ? -result : result;
        });
      }



      return {
        success: true,
        resultCount: projections.length,
        filters: criteria,
        data: projections
      };
    } catch (error) {
      console.error(`[ADVANCED SEARCH] Error - ${error.message}`);
      throw error;
    }
  }

  async searchByDay(jour) {
    try {
      const date = new Date(jour);
      const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

      const horaires = await Horaire.find({
        date: { $gte: startOfDay, $lt: endOfDay }
      }).sort({ heure: 1 });

      const projections = await Projection.find({
        horaire_id: { $in: horaires.map(h => h._id) }
      }).populate('horaire_id').lean();

      const groupedByHeure = {};

      projections.forEach(proj => {
        const heure = proj.horaire_id.heure;
        if (!groupedByHeure[heure]) {
          groupedByHeure[heure] = [];
        }
        groupedByHeure[heure].push({
          ...proj,
          date: proj.horaire_id.date,
          heure: proj.horaire_id.heure
        });
      });



      return {
        success: true,
        jour,
        total: projections.length,
        groupedByHeure
      };
    } catch (error) {
      console.error(`[SEARCH BY DAY] Error - ${error.message}`);
      throw error;
    }
  }

  async searchByWeek(dateDebut) {
    try {
      const start = new Date(dateDebut);
      const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

      const horaires = await Horaire.find({
        date: { $gte: start, $lt: end }
      }).sort({ date: 1, heure: 1 });

      const projections = await Projection.find({
        horaire_id: { $in: horaires.map(h => h._id) }
      }).populate('horaire_id').lean();

      const groupedByDate = {};

      projections.forEach(proj => {
        const dateKey = proj.horaire_id.date.toISOString().split('T')[0];
        if (!groupedByDate[dateKey]) {
          groupedByDate[dateKey] = [];
        }
        groupedByDate[dateKey].push({
          ...proj,
          date: proj.horaire_id.date,
          heure: proj.horaire_id.heure
        });
      });



      return {
        success: true,
        semaine: { debut: start, fin: end },
        total: projections.length,
        groupedByDate
      };
    } catch (error) {
      console.error(`[SEARCH BY WEEK] Error - ${error.message}`);
      throw error;
    }
  }

  exportToJSON(projections) {
    return JSON.stringify(projections, null, 2);
  }

  exportToCSV(projections) {
    if (!projections || projections.length === 0) {
      return 'Aucune projection trouvée\n';
    }

    // En-têtes CSV bien définis
    const headers = [
      'ID',
      'Film',
      'Salle',
      'Numéro Salle',
      'Heure',
      'Date',
      'Places Disponibles',
      'Capacité',
      'Taux Occupation (%)'
    ];

    // Fonction pour échapper les caractères spéciaux en CSV
    const escapeCsvValue = (value) => {
      if (value === null || value === undefined) return '';
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    // Transformer les données
    const rows = projections.map(proj => {
      const tauxOccupation = proj.capacite > 0
        ? ((proj.capacite - proj.places_disponibles) / proj.capacite * 100).toFixed(2)
        : '0.00';

      const dateFormatted = proj.date
        ? new Date(proj.date).toISOString().split('T')[0]
        : '';

      return [
        escapeCsvValue(proj._id),
        escapeCsvValue(proj.film_titre),
        escapeCsvValue(proj.salle_id),
        escapeCsvValue(proj.salle_numero),
        escapeCsvValue(proj.heure),
        escapeCsvValue(dateFormatted),
        proj.places_disponibles,
        proj.capacite,
        tauxOccupation
      ].join(',');
    });

    // Combiner en-têtes + lignes
    const csv = [headers.join(','), ...rows].join('\n');

    return csv;
  }
}

module.exports = new SearchService();