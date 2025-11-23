const Projection = require('../models/projection');
const Horaire = require('../models/Horaire');

exports.createProjection = async (req, res) => {
  try {
    const { horaire_id, film_id, salle_id, film_titre, salle_numero, capacite } = req.body;
    
    const horaire = await Horaire.findById(horaire_id);
    if (!horaire) return res.status(404).json({ message: 'Horaire non trouvé' });
    
    const projection = new Projection({
      horaire_id,
      film_id,
      salle_id,
      film_titre,
      salle_numero,
      capacite,
      places_disponibles: capacite
    });
    
    await projection.save();
    res.status(201).json(projection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getProjectionsByHoraire = async (req, res) => {
  try {
    const projections = await Projection.find({ horaire_id: req.params.horaireId });
    res.json(projections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectionById = async (req, res) => {
  try {
    const projection = await Projection.findById(req.params.id).populate('horaire_id');
    if (!projection) return res.status(404).json({ message: 'Projection non trouvée' });
    res.json(projection);
  } catch (error) {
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
    if (!projection) return res.status(404).json({ message: 'Projection non trouvée' });
    res.json(projection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProjection = async (req, res) => {
  try {
    const projection = await Projection.findByIdAndDelete(req.params.id);
    if (!projection) return res.status(404).json({ message: 'Projection non trouvée' });
    res.json({ message: 'Projection supprimée avec succès' });
  } catch (error) {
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
    res.json({ horaires, projections });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};