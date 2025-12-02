const Genre = require('../models/genre');

exports.createGenre = async (req, res) => {
  try {
    const g = await Genre.create(req.body);
    res.status(201).json(g);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getGenres = async (req, res) => {
  const genres = await Genre.find();
  res.json(genres);
};

exports.getGenre = async (req, res) => {
  const g = await Genre.findById(req.params.id);
  if (!g) return res.status(404).json({ error: 'Genre not found' });
  res.json(g);
};

exports.updateGenre = async (req, res) => {
  const g = await Genre.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!g) return res.status(404).json({ error: 'Genre not found' });
  res.json(g);
};

exports.deleteGenre = async (req, res) => {
  await Genre.findByIdAndDelete(req.params.id);
  res.status(204).send();
};
