const asyncHandler = require('express-async-handler'); // Pour gérer les erreurs async facilement
const User = require('../models/user'); // Notre modèle User
const bcrypt = require('bcryptjs'); // Pour hasher les mots de passe
const jwt = require('jsonwebtoken'); // Pour créer des tokens JWT(json web token) 
const crypto = require('crypto'); // Pour générer des tokens sécurisés
const sendEmail = require('../utils/sendEmail');

// Recevoir l'instance io depuis app.js
let io;
const setSocketIo = (socketIoInstance) => {
    io = socketIoInstance;
};

//Vérification email

const verifyUser = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const user = await User.findOne({ verificationToken: token });

    if (!user) {
        return res.status(400).json({
            success: false,
            message: 'Token de vérification invalide'
        });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ message: 'Compte vérifié avec succès' });
});


// Register : créer un nouvel utilisateur
const registerUser = asyncHandler(async (req, res) => {
    const { nom, email, password } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ email });
    if (userExists) {
        return res.status(400).json({
            success: false,
            message: 'Utilisateur déjà existant'
        });
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);


    // Générer token de vérification pour email
    const verificationToken = crypto.randomBytes(20).toString('hex');

    // Créer l'utilisateur
    const user = await User.create({
        nom,
        email,
        password: hashedPassword,
        role: req.body.role || 'user',
        isVerified: req.body.role === 'admin' ? true : false,
        verificationToken: req.body.role === 'admin' ? undefined : verificationToken
    });

    if (user) {
        // Envoyer email de vérification
        const verificationUrl = `${req.protocol}://${req.get('host')}/api/users/verify/${verificationToken}`;
        await sendEmail({
            to: user.email,
            subject: 'Vérifiez votre compte',
            text: `Cliquez sur ce lien pour vérifier votre compte: ${verificationUrl}`
        });

        //Notifier en temps réel l'inscription d'un nouvel utilisateur
        if (io) {
            io.emit('newUser', {
                nom: user.nom,
                email: user.email,
                role: user.role
            });
        }

        res.status(201).json({
            _id: user._id,
            nom: user.nom,
            email: user.email,
            role: user.role,
            token: generateToken(user._id) // Génération du JWT
        });
    } else {
        return res.status(400).json({
            success: false,
            message: 'Données invalides'
        });
    }
});

//  Login : authentifier un utilisateur
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await User.findOne({ email });

    // Vérification si le compte est confirmé
    if (user && !user.isVerified) {
        return res.status(401).json({
            success: false,
            message: 'Veuillez vérifier votre compte avant de vous connecter'
        });
    }

    if (user && (await bcrypt.compare(password, user.password))) {
        if (io) io.emit('userLogin', { nom: user.nom, email: user.email });
        // Ajouter l'utilisateur à la Map pour le compteur
        if (io) {
            io.connectedUsers.set(user._id.toString(), 'postman-login');
            io.emit('stats', { connectedUsers: io.connectedUsers.size });
        }

        res.json({
            _id: user._id,
            nom: user.nom,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });
    } else {
        return res.status(401).json({
            success: false,
            message: 'Email ou mot de passe invalide'
        });
    }
});

//  Générer un token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d' // Le token expire dans 30 jours
    });
};



//  Mettre à jour un utilisateur
const updateUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'Utilisateur non trouvé'
        });
    }
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Action non autorisée'
        });
    }


    // Mettre à jour seulement les champs fournis
    user.nom = req.body.nom || user.nom;
    user.email = req.body.email || user.email;

    // Seul un admin peut changer le rôle
    if (req.user.role === 'admin' && req.body.role) {
        user.role = req.body.role;
    }

    const updatedUser = await user.save();
    const { password, ...userWithoutPassword } = updatedUser.toObject();

    // Notifier en temps réel la mise à jour d'un utilisateur 

    if (io) {
        console.log('IO instance dans updateUser :', !!io); // debug
        console.log('Données à émettre :', {
            id: updatedUser._id,
            nom: updatedUser.nom,
            email: updatedUser.email,
            role: updatedUser.role
        }); // debug

        io.emit("userUpdated", {

            id: updatedUser._id,
            nom: updatedUser.nom,
            email: updatedUser.email,
            role: updatedUser.role
        });
    } else {
        console.log('IO non défini, impossible d’émettre userUpdated');
    }
    res.json(userWithoutPassword);
});


//  Supprimer un utilisateur
const deleteUser = asyncHandler(async (req, res) => {

    //chercher l'utilisateur par ID 
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'Utilisateur non trouvé'
        });
    }

    // Sécurité : seul l'utilisateur lui-même ou un admin peut supprimer
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Action non autorisée'
        });
    }
    const userDeleted = await User.findByIdAndDelete(req.params.id);

    if (!userDeleted) {
        return res.status(404).json({ message: 'Utilisateur non trouvé ou déjà supprimé' });
    }
    // Notifier en temps réel la suppression d'un utilisateur 
    if (io) {
        io.emit("userDeleted", { id: req.params.id });
    }

    res.json({ message: 'Utilisateur supprimé avec succès' });
});

// Récupérer le profil d’un utilisateur par ID
const getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select('-password'); // ne pas renvoyer le mot de passe

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'Utilisateur non trouvé'
        });
    }

    // Sécurité : seul l'utilisateur ou un admin peut voir
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Action non autorisée'
        });
    }

    res.json(user);
});

// Récupérer tous les utilisateurs (admin uniquement)
const getAllUsers = asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Action non autorisée'
        });
    }

    const users = await User.find().select('-password');
    res.json(users);
});

// oublier mot de passe 
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
        res.status(404);
        throw new Error('Utilisateur non trouvé');
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    const resetUrl = `${req.protocol}://${req.get('host')}/api/users/reset-password/${resetToken}`;
    await sendEmail({
        to: user.email,
        subject: 'Réinitialisation de mot de passe',
        text: `Clique sur ce lien pour réinitialiser ton mot de passe: ${resetUrl}`
    });

    res.json({ message: 'Token de réinitialisation généré', resetUrl });
});

//RESET mot de passe 
const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() } // Token non expiré
    });
    if (!user) {
        return res.status(400).json({
            success: false,
            message: 'Token invalide ou expiré'
        });
    }

    // Mettre à jour le mot de passe
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Supprimer les champs de reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ message: 'Mot de passe réinitialisé avec succès' });
});

// Exporter les fonctions pour les utiliser dans les routes
module.exports = {
    registerUser,
    loginUser,
    updateUser,
    deleteUser,
    getUserById,
    getAllUsers,
    forgotPassword,
    resetPassword,
    verifyUser,
    setSocketIo
};   