const Projection = require('../models/projection');
const Horaire = require('../models/Horaire');
const EmailService = require('../services/notification/emailService');

exports.createProjection = async (req, res) => {
  try {
    const { horaire_id, film_id, salle_id, film_titre, salle_numero, capacite, av, filmInfo } = req.body;
    
    const horaire = await Horaire.findById(horaire_id);
    if (!horaire) {
      console.log(`[CREATE PROJECTION] Error - Horaire ${horaire_id} not found`);
      return res.status(404).json({ message: 'Horaire non trouvé' });
    }
    
    const projection = new Projection({
      horaire_id,
      film_id,
      salle_id,
      film_titre,
      salle_numero,
      capacite,
      places_disponibles: capacite,
      av: av || false
    });
    
    await projection.save();
    console.log(`[CREATE PROJECTION] Success - Projection created: ${film_titre} in room ${salle_numero} (av=${av})`);

    //  Si avant-première (av=true), envoyer les notifications
    if (av === true) {
      try {
        const notificationResult = await EmailService.sendAvantPremiereNotification(
          projection,
          filmInfo || { 
            titre: film_titre,
            genre: 'Action',
            description: `Découvrez ${film_titre} en avant-première!`
          }
        );
        console.log(`[CREATE PROJECTION] Notification sent to ${notificationResult.recipientsCount} users`);
        
        return res.status(201).json({
          success: true,
          projection,
          notification: notificationResult
        });
      } catch (notificationError) {
        console.error(`[CREATE PROJECTION] Notification error - ${notificationError.message}`);
        // Retourner la projection même si la notification échoue
        return res.status(201).json({
          success: true,
          projection,
          notification: {
            success: false,
            message: `Projection créée mais erreur d'envoi de notification: ${notificationError.message}`
          }
        });
      }
    }

    res.status(201).json({
      success: true,
      projection,
      notification: {
        success: false,
        message: 'Pas d\'avant-première (av=false)'
      }
    });
  } catch (error) {
    console.error(`[CREATE PROJECTION] Error - ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

exports.getProjectionsByHoraire = async (req, res) => {
  try {
    const projections = await Projection.find({ horaire_id: req.params.horaireId });
    console.log(`[GET PROJECTIONS BY HORAIRE] Success - Found ${projections.length} projections`);
    res.json(projections);
  } catch (error) {
    console.error(`[GET PROJECTIONS BY HORAIRE] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectionById = async (req, res) => {
  try {
    const projection = await Projection.findById(req.params.id).populate('horaire_id');
    if (!projection) {
      console.log(`[GET PROJECTION BY ID] Error - Projection ${req.params.id} not found`);
      return res.status(404).json({ message: 'Projection non trouvée' });
    }
    console.log(`[GET PROJECTION BY ID] Success - Retrieved projection ${projection.film_titre}`);
    res.json(projection);
  } catch (error) {
    console.error(`[GET PROJECTION BY ID] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

exports.updateProjection = async (req, res) => {
  try {
    const projection = await Projection.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    if (!projection) {
      console.log(`[UPDATE PROJECTION] Error - Projection ${req.params.id} not found`);
      return res.status(404).json({ message: 'Projection non trouvée' });
    }
    console.log(`[UPDATE PROJECTION] Success - Projection updated`);
    res.json(projection);
  } catch (error) {
    console.error(`[UPDATE PROJECTION] Error - ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProjection = async (req, res) => {
  try {
    const projection = await Projection.findByIdAndDelete(req.params.id);
    if (!projection) {
      console.log(`[DELETE PROJECTION] Error - Projection ${req.params.id} not found`);
      return res.status(404).json({ message: 'Projection non trouvée' });
    }
    console.log(`[DELETE PROJECTION] Success - Projection deleted`);
    res.json({ message: 'Projection supprimée avec succès' });
  } catch (error) {
    console.error(`[DELETE PROJECTION] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectionsByDate = async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const horaires = await Horaire.find({
      date: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      }
    });
    
    const projections = await Projection.find({ horaire_id: { $in: horaires.map(h => h._id) } });
    console.log(`[GET PROJECTIONS BY DATE] Success - Found ${projections.length} projections for ${req.params.date}`);
    res.json({ horaires, projections });
  } catch (error) {
    console.error(`[GET PROJECTIONS BY DATE] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

//get all projections
exports.getAllProjections = async (req, res) => {
  try {
    const projections = await Projection.find().populate('horaire_id').sort({ createdAt: -1 });
    console.log(`[GET ALL PROJECTIONS] Success - Found ${projections.length} projections`);
    res.json(projections);
  } catch (error) {
    console.error(`[GET ALL PROJECTIONS] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};