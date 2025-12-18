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
    console.log(`[CREATE HORAIRE] Success - Horaire created at ${heure} on ${date}`);
    res.status(201).json(horaire);
  } catch (error) {
    console.error(`[CREATE HORAIRE] Error - ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

exports.getAllHoraires = async (req, res) => {
  try {
    const horaires = await Horaire.find().sort({ date: 1, heure: 1 });
    console.log(`[GET ALL HORAIRES] Success - Found ${horaires.length} horaires`);
    res.json(horaires);
  } catch (error) {
    console.error(`[GET ALL HORAIRES] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

exports.getHoraireById = async (req, res) => {
  try {
    const horaire = await Horaire.findById(req.params.id);
    if (!horaire) {
      console.log(`[GET HORAIRE BY ID] Error - Horaire ${req.params.id} not found`);
      return res.status(404).json({ message: 'Horaire non trouvé' });
    }
    
    const projections = await Projection.find({ horaire_id: horaire._id });
    console.log(`[GET HORAIRE BY ID] Success - Retrieved horaire with ${projections.length} projections`);
    res.json({ horaire, projections });
  } catch (error) {
    console.error(`[GET HORAIRE BY ID] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

exports.updateHoraire = async (req, res) => {
  try {
    const { heure, date } = req.body;
    
    // Construire l'objet de mise à jour avec seulement les champs fournis
    const updateData = { updatedAt: Date.now() };
    if (heure !== undefined) updateData.heure = heure;
    if (date !== undefined) updateData.date = new Date(date);
    
    const horaire = await Horaire.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    if (!horaire) {
      console.log(`[UPDATE HORAIRE] Error - Horaire ${req.params.id} not found`);
      return res.status(404).json({ message: 'Horaire non trouvé' });
    }
    console.log(`[UPDATE HORAIRE] Success - Horaire updated`);
    res.json(horaire);
  } catch (error) {
    console.error(`[UPDATE HORAIRE] Error - ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

exports.deleteHoraire = async (req, res) => {
  try {
    const horaire = await Horaire.findById(req.params.id);
    if (!horaire) {
      console.log(`[DELETE HORAIRE] Error - Horaire ${req.params.id} not found`);
      return res.status(404).json({ message: 'Horaire non trouvé' });
    }
    
    await Projection.deleteMany({ horaire_id: horaire._id });
    await Horaire.findByIdAndDelete(req.params.id);
    
    console.log(`[DELETE HORAIRE] Success - Horaire deleted with all related projections`);
    res.json({ message: 'Horaire supprimé avec succès' });
  } catch (error) {
    console.error(`[DELETE HORAIRE] Error - ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};