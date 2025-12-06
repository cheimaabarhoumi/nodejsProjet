const io = require("socket.io-client");

// Connexion au serveur Socket.IO
const socket = io("http://localhost:5000"); // Remplace le port si nécessaire

// Lorsque la connexion est établie
socket.on("connect", () => {
    console.log("Connecté au serveur Socket.IO avec l'id :", socket.id);
});

// Fonction de login pour envoyer l'ID utilisateur au serveur Socket.IO 
async function loginUser(email, password) {
    try {
        // Appel à ton API login
        const res = await fetch("http://localhost:5000/api/users/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const user = await res.json();

        if (user && user._id) {
            // Envoyer le vrai _id au serveur Socket.IO
            socket.emit("login", user._id);
            console.log("Login envoyé à Socket.IO pour l'utilisateur :", user._id);
        } else {
            console.log("Échec du login : identifiant non trouvé");
        }
    } catch (err) {
        console.error("[ERROR] Login error:", err);
    }
}

// Écouter l'événement newUser
socket.on("newUser", (data) => {
    console.log("Nouvel utilisateur inscrit :", data);
});

// Écouter l'événement userLogin
socket.on("userLogin", (data) => {
    console.log("Utilisateur connecté :", data);
});

socket.on('userUpdated', (data) => {
    console.log('Utilisateur mis à jour :', data);
});


// Écouter l'événement userDeleted
socket.on('userDeleted', (data) => {
    console.log('Utilisateur supprimé :', data);
});

// Écouter les stats de connexion
socket.on("stats", (data) => {
    console.log("Statistiques en temps réel :", data);
});

// Déconnexion
socket.on("disconnect", () => {
    console.log("Déconnecté du serveur");
});
