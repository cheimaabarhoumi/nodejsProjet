const yup = require('yup');
const mongoose = require('mongoose');

const validate = async (req, res, next) => {
    try {
        // Définir le schéma de validation
        const schema = yup.object().shape({
            title: yup
                .string()
                .min(1, 'Le titre doit contenir au moins 1 caractère')
                .max(200, 'Le titre ne peut pas dépasser 200 caractères')
                .required('Le titre du film est obligatoire'),
            
            durationMinutes: yup
                .number()
                .min(1, 'La durée doit être au moins 1 minute')
                .max(1000, 'La durée ne peut pas dépasser 1000 minutes')
                .required('La durée est obligatoire'),
            
            description: yup
                .string()
                .max(2000, 'La description ne peut pas dépasser 2000 caractères')
                .optional(),
            
            genre: yup
                .string()
                .test('is-objectid', 'ID du genre invalide', (value) => {
                    return mongoose.Types.ObjectId.isValid(value);
                })
                .required('Le genre est obligatoire'),
            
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
                .optional()
        });

        console.log('body: ' + JSON.stringify(req.body));
        
        // Valider les données reçues
        await schema.validate(req.body, { abortEarly: false });

        next(); // Si validation OK, continuer vers le controller

    } catch (error) {
        console.log(error);
        res.status(400).json({ 
            error: 'Erreur de validation',
            details: error.errors 
        });
    }
};

module.exports = { validate };