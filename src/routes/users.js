const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    updateUser,
    deleteUser,
    getUserById,
    getAllUsers,
    forgotPassword,
    resetPassword,
    verifyUser
} = require('../controllers/usersController');

const protect = require('../middlewares/auth');
const {
    validateRegister,
    validateLogin,
    validateUpdate,
    validateForgotPassword,
    validateResetPassword,

} = require('../middlewares/validation');

const User = require('../models/user');

// Route pour s'enregistrer
router.post('/register', validateRegister, registerUser);

// Route pour se connecter
router.post('/login', validateLogin, loginUser);

// Route de vérification de l'utilisateur
router.get('/verify/:token', verifyUser);

// Routes pour la réinitialisation du mot de passe
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.put('/reset-password/:token', validateResetPassword, resetPassword);
router.get('/', protect, getAllUsers);


//route pour gérer les utilisateurs
router.put('/:id', protect, validateUpdate, updateUser);
router.delete('/:id', protect, deleteUser);
router.get('/:id', protect, getUserById);


module.exports = router;
