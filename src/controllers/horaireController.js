const Horaire = require('../models/Horaire');
const Projection = require('../models/projection');

exports.createHoraire = async (req, res) => {
  try {
    const { heure, date } = req.body;
    
    const horaire = new Horaire({
      heure,
      date: new Date(date)
    });
    
    await horaire.save();
    res.status(201).json(horaire);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllHoraires = async (req, res) => {
  try {
    const horaires = await Horaire.find().sort({ date: 1, heure: 1 });
    res.json(horaires);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getHoraireById = async (req, res) => {
  try {
    const horaire = await Horaire.findById(req.params.id);
    if (!horaire) return res.status(404).json({ message: 'Horaire non trouvé' });
    
    const projections = await Projection.find({ horaire_id: horaire._id });
    res.json({ horaire, projections });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateHoraire = async (req, res) => {
  try {
    const { heure, date } = req.body;
    const horaire = await Horaire.findByIdAndUpdate(
      req.params.id,
      { heure, date: new Date(date), updatedAt: Date.now() },
      { new: true }
    );
    if (!horaire) return res.status(404).json({ message: 'Horaire non trouvé' });
    res.json(horaire);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteHoraire = async (req, res) => {
  try {
    const horaire = await Horaire.findById(req.params.id);
    if (!horaire) return res.status(404).json({ message: 'Horaire non trouvé' });
    
    await Projection.deleteMany({ horaire_id: horaire._id });
    await Horaire.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Horaire supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};