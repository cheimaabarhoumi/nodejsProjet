const Film = require('../models/film');
const Genre = require('../models/genre');

// 1) Nombre total de films par genre
exports.filmsPerGenre = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: '$genre',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'genres',            // nom de la collection MongoDB
          localField: '_id',
          foreignField: '_id',
          as: 'genre'
        }
      },
      { $unwind: '$genre' },
      {
        $project: {
          _id: 0,
          genreId: '$genre._id',
          genreName: '$genre.name',
          count: 1
        }
      }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2) Film le mieux noté de chaque genre
exports.bestFilmPerGenre = async (req, res) => {
  try {
    const result = await Film.aggregate([
      { $sort: { rating: -1 } }, // on trie par note descendante
      {
        $group: {
          _id: '$genre',
          bestFilm: { $first: '$$ROOT' } // $$ROOT = document complet
        }
      },
      {
        $lookup: {
          from: 'genres',
          localField: '_id',
          foreignField: '_id',
          as: 'genre'
        }
      },
      { $unwind: '$genre' },
      {
        $project: {
          _id: 0,
          genreId: '$genre._id',
          genreName: '$genre.name',
          filmId: '$bestFilm._id',
          title: '$bestFilm.title',
          rating: '$bestFilm.rating'
        }
      }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3) Durée moyenne des films par genre
exports.averageDurationByGenre = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: '$genre',
          averageDuration: { $avg: '$durationMinutes' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'genres',
          localField: '_id',
          foreignField: '_id',
          as: 'genre'
        }
      },
      { $unwind: '$genre' },
      {
        $project: {
          _id: 0,
          genreId: '$genre._id',
          genreName: '$genre.name',
          count: 1,
          averageDuration: 1
        }
      }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4) Top N des films les mieux notés
exports.topRatedFilms = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const films = await Film.find()
      .sort({ rating: -1 })
      .limit(limit)
      .populate('genre', 'name');

    res.json({
      count: films.length,
      films: films
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 5) Nombre de films par réalisateur
exports.filmsByDirector = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: '$director',
          count: { $sum: 1 },
          averageRating: { $avg: '$rating' }
        }
      },
      {
        $project: {
          _id: 0,
          director: '$_id',
          count: 1,
          averageRating: 1
        }
      },
      { $sort: { count: -1 } } // réalisateurs avec le plus de films en premier
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 6) Films par année
exports.filmsByYear = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: { $year: '$releaseDate' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          year: '$_id',
          count: 1
        }
      },
      { $sort: { year: 1 } }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 7) Films par année/mois
exports.filmsByYearMonth = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$releaseDate' },
            month: { $month: '$releaseDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          count: 1
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 8) Genre le plus populaire (le plus de films)
exports.mostPopularGenre = async (req, res) => {
  try {
    const result = await Film.aggregate([
      {
        $group: {
          _id: '$genre',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: 'genres',
          localField: '_id',
          foreignField: '_id',
          as: 'genre'
        }
      },
      { $unwind: '$genre' },
      {
        $project: {
          _id: 0,
          genreId: '$genre._id',
          genreName: '$genre.name',
          count: 1
        }
      }
    ]);

    res.json(result[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
