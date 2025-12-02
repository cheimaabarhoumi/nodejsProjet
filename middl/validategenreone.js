const yup = require('yup');

const validate = async (req, res, next) => {
    try {
        // Définir le schéma de validation
        const schema = yup.object().shape({
            name: yup
                .string()
                .min(2, 'Le nom doit contenir au moins 2 caractères')
                .max(50, 'Le nom ne peut pas dépasser 50 caractères')
                .required('Le nom du genre est obligatoire'),
            
            description: yup
                .string()
                .max(500, 'La description ne peut pas dépasser 500 caractères')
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