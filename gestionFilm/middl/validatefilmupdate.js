const yup = require('yup');
const mongoose = require('mongoose');

const validateUpdate = async (req, res, next) => {
    try {
        // Schéma de validation pour UPDATE - tous les champs sont optionnels
        const schema = yup.object().shape({
            title: yup
                .string()
                .min(1, 'Le titre doit contenir au moins 1 caractère')
                .max(200, 'Le titre ne peut pas dépasser 200 caractères')
                .optional(),
            
            durationMinutes: yup
                .number()
                .min(1, 'La durée doit être au moins 1 minute')
                .max(1000, 'La durée ne peut pas dépasser 1000 minutes')
                .optional(),
            
            description: yup
                .string()
                .max(2000, 'La description ne peut pas dépasser 2000 caractères')
                .optional(),
            
            genre: yup
                .string()
                .test('is-objectid', 'ID du genre invalide', (value) => {
                    if (!value) return true; // Si pas de valeur, c'est valide (optionnel)
                    return mongoose.Types.ObjectId.isValid(value);
                })
                .optional(),
            
            releaseDate: yup
                .date()
                .optional(),
            
            director: yup
                .string()
                .max(100, 'Le nom du réalisateur ne peut pas dépasser 100 caractères')
                .optional(),
            
            rating: yup
                .number()
                .min(0, 'La note doit être entre 0 et 10')
                .max(10, 'La note doit être entre 0 et 10')
                .optional(),
            
            isFavorite: yup
                .boolean()
                .optional(),
            
            inWatchlist: yup
                .boolean()
                .optional()
        });

        console.log('UPDATE body: ' + JSON.stringify(req.body));
        
        // Valider les données reçues
        await schema.validate(req.body, { abortEarly: false });
        
        next();
    } catch (err) {
        console.error('Erreur de validation UPDATE:', err);
        return res.status(400).json({
            error: 'Validation échouée',
            details: err.errors || [err.message]
        });
    }
};

module.exports = { validateUpdate };
