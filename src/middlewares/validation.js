const yup = require('yup');
const User = require('../models/user'); // Pour vérifier l'unicité de l'email

// --- Validation mot de passe avancée ---
const passwordRules = yup.string()
    .required('Le mot de passe est obligatoire')
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .matches(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .matches(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre')
    .matches(/[@$!%*?&]/, 'Le mot de passe doit contenir au moins un caractère spécial (@, $, !, %, *, ?, &)')
    .matches(/^\S*$/, 'Le mot de passe ne doit pas contenir d’espace');

// --- Validation pour l'enregistrement (register) ---
const registerSchema = yup.object({
    nom: yup.string().required('Le nom est obligatoire').min(2).max(50),
    email: yup.string().email('Email invalide').required('L\'email est obligatoire'),
    password: passwordRules,
    role: yup.string().oneOf(['user', 'admin']).default('user')
});

const validateRegister = async (req, res, next) => {
    try {
        await registerSchema.validate(req.body, { abortEarly: false });

        // Vérifier si l'email existe déjà
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) {
            return res.status(400).json({ errors: ['Cet email est déjà utilisé'] });
        }

        next();
    } catch (err) {
        res.status(400).json({ errors: err.errors });
    }
};

// --- Validation login ---
const loginSchema = yup.object({
    email: yup.string().email('Email invalide').required('Email obligatoire'),
    password: yup.string().required('Mot de passe obligatoire')
});

const validateLogin = async (req, res, next) => {
    try {
        await loginSchema.validate(req.body, { abortEarly: false });
        next();
    } catch (err) {
        res.status(400).json({ errors: err.errors });
    }
};

// --- Validation update ---
const updateSchema = yup.object({
    nom: yup.string().min(2).max(50),
    email: yup.string().email('Email invalide'),
    role: yup.string().oneOf(['user', 'admin'])
});

const validateUpdate = async (req, res, next) => {
    try {
        await updateSchema.validate(req.body, { abortEarly: false });
        next();
    } catch (err) {
        res.status(400).json({ errors: err.errors });
    }
};

// --- Forgot password ---
const forgotPasswordSchema = yup.object({
    email: yup.string().email('Email invalide').required('Email obligatoire')
});

const validateForgotPassword = async (req, res, next) => {
    try {
        await forgotPasswordSchema.validate(req.body, { abortEarly: false });
        next();
    } catch (err) {
        res.status(400).json({ errors: err.errors });
    }
};

// --- Reset password ---
const resetPasswordSchema = yup.object({
    password: passwordRules
});

const validateResetPassword = async (req, res, next) => {
    try {
        await resetPasswordSchema.validate(req.body, { abortEarly: false });
        next();
    } catch (err) {
        res.status(400).json({ errors: err.errors });
    }
};

module.exports = {
    validateRegister,
    validateLogin,
    validateUpdate,
    validateForgotPassword,
    validateResetPassword
};

