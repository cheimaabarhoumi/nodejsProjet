const Film = require('../models/film');
const Genre = require('../models/genre');

exports.createFilm = async (req, res) => {
  try {
    // vérifie genre existe
    const genre = await Genre.findById(req.body.genre);
    if (!genre) return res.status(400).json({ error: 'Genre invalide' });

    const f = await Film.create(req.body);
    res.status(201).json(f);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getFilms = async (req, res) => {
  try {
    // populate pour inclure nom du genre
    const films = await Film.find().populate('genre', 'name');
    res.json(films);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFilm = async (req, res) => {
  try {
    const f = await Film.findById(req.params.id).populate('genre', 'name');
    if (!f) return res.status(404).json({ error: 'Film non trouvé' });
    res.json(f);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFilm = async (req, res) => {
  try {
    // si update genre vérifier son existence
    if (req.body.genre) {
      const g = await Genre.findById(req.body.genre);
      if (!g) return res.status(400).json({ error: 'Genre invalide' });
    }
    const f = await Film.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!f) return res.status(404).json({ error: 'Film non trouvé' });
    res.json(f);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteFilm = async (req, res) => {
  try {
    await Film.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Filtrage et recherche avancée
exports.searchAndFilter = async (req, res) => {
  try {
    const { 
      genre, 
      search, 
      minRating, 
      maxRating,
      minDuration, 
      maxDuration,
      sortBy,
      order 
    } = req.query;

    // Construction du filtre dynamique
    let filter = {};

    // 1. Filtrer par genre
    if (genre) {
      filter.genre = genre;
    }

    // 2. Recherche par titre (insensible à la casse)
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // 3. Filtrer par note minimale
    if (minRating) {
      filter.rating = { ...filter.rating, $gte: parseFloat(minRating) };
    }

    // 4. Filtrer par note maximale
    if (maxRating) {
      filter.rating = { ...filter.rating, $lte: parseFloat(maxRating) };
    }

    // 5. Filtrer par durée minimale
    if (minDuration) {
      filter.durationMinutes = { ...filter.durationMinutes, $gte: parseInt(minDuration) };
    }

    // 6. Filtrer par durée maximale
    if (maxDuration) {
      filter.durationMinutes = { ...filter.durationMinutes, $lte: parseInt(maxDuration) };
    }

    // Construction du tri
    let sort = {};
    if (sortBy) {
      const sortOrder = order === 'desc' ? -1 : 1;
      sort[sortBy] = sortOrder;
    } else {
      sort.createdAt = -1; // Par défaut, tri par date de création décroissante
    }

    // Exécution de la requête
    const films = await Film.find(filter)
      .populate('genre', 'name description')
      .sort(sort);

    res.json({
      count: films.length,
      films: films
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// =======================
// MÉTIER 3 : Recos & Favoris
// =======================

// Recommandation de films similaires (même genre OU même réalisateur)
exports.getSimilarFilms = async (req, res) => {
  try {
    const film = await Film.findById(req.params.id);
    if (!film) return res.status(404).json({ error: 'Film non trouvé' });

    const limit = parseInt(req.query.limit) || 10;

    const similarFilms = await Film.find({
      _id: { $ne: film._id }, // exclure le film lui-même
      $or: [
        { genre: film.genre },
        { director: film.director }
      ]
    })
      .sort({ rating: -1 })
      .limit(limit)
      .populate('genre', 'name');

    res.json({
      baseFilm: film,
      count: similarFilms.length,
      films: similarFilms
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Films récemment ajoutés (tri par createdAt DESC)
exports.getRecentFilms = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const films = await Film.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('genre', 'name');

    res.json({
      count: films.length,
      films
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Films les plus anciens (tri par createdAt ASC)
exports.getOldestFilms = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const films = await Film.find()
      .sort({ createdAt: 1 })
      .limit(limit)
      .populate('genre', 'name');

    res.json({
      count: films.length,
      films
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Marquer un film comme "favori" (ou retirer avec ?action=remove)
exports.markAsFavorite = async (req, res) => {
  try {
    const action = req.query.action; // 'remove' pour retirer des favoris

    const film = await Film.findById(req.params.id);
    if (!film) return res.status(404).json({ error: 'Film non trouvé' });

    if (action === 'remove') {
      film.isFavorite = false;
    } else {
      film.isFavorite = true;
    }

    await film.save();

    res.json(film);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister les films favoris
exports.getFavoriteFilms = async (req, res) => {
  try {
    const films = await Film.find({ isFavorite: true })
      .sort({ createdAt: -1 })
      .populate('genre', 'name');

    res.json({
      count: films.length,
      films
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Ajouter un film à la watchlist (ou retirer avec ?action=remove)
exports.addToWatchlist = async (req, res) => {
  try {
    const action = req.query.action;

    const film = await Film.findById(req.params.id);
    if (!film) return res.status(404).json({ error: 'Film non trouvé' });

    if (action === 'remove') {
      film.inWatchlist = false;
    } else {
      film.inWatchlist = true;
    }

    await film.save();

    res.json(film);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister les films de la watchlist
exports.getWatchlistFilms = async (req, res) => {
  try {
    const films = await Film.find({ inWatchlist: true })
      .sort({ createdAt: -1 })
      .populate('genre', 'name');

    res.json({
      count: films.length,
      films
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
