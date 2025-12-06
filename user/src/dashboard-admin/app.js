// dashboard-admin/app.js
const socket = io("http://localhost:5000"); // connexion au backend Socket.IO

// DOM elements
const connectedUsersEl = document.getElementById("connectedUsers");
const newUsersEl = document.getElementById("newUsers");
const notificationsEl = document.getElementById("notifications");

// Connexion au serveur
socket.on("connect", () => {
    console.log("Connecté au serveur Socket.IO avec l'id :", socket.id);
});

// Mettre à jour le nombre d'utilisateurs connectés
socket.on("stats", (data) => {
    connectedUsersEl.textContent = data.connectedUsers;
});

// Ajouter un nouvel utilisateur à la liste
socket.on("newUser", (data) => {
    const li = document.createElement("li");
    li.textContent = `${data.nom} (${data.email}) - ${data.role}`;
    newUsersEl.appendChild(li);

    // Notification
    addNotification(`Nouvel utilisateur : ${data.nom} (${data.email})`);
});

// Notification utilisateur connecté
socket.on("userLogin", (data) => {
    addNotification(`Utilisateur connecté : ${data.nom} (${data.email})`);
});

// Notification utilisateur mis à jour
socket.on("userUpdated", (data) => {
    addNotification(`Utilisateur mis à jour : ${data.nom} (${data.email}) - rôle : ${data.role}`);
});

// Notification utilisateur supprimé
socket.on("userDeleted", (data) => {
    addNotification(`Utilisateur supprimé : ID = ${data.id}`);
});

// Afficher tous les utilisateurs existants dès le chargement
socket.on("allUsers", (users) => {
    newUsersEl.innerHTML = ""; // vider la liste actuelle
    users.forEach(user => {
        const li = document.createElement("li");
        li.textContent = `${user.nom} (${user.email}) - ${user.role}`;
        newUsersEl.appendChild(li);
    });
});

// Notifications pour reset password / forgot password
socket.on("passwordResetRequested", (data) => {
    addNotification(`Reset password demandé pour : ${data.email}`);
});

socket.on("passwordResetDone", (data) => {
    addNotification(`Mot de passe réinitialisé pour : ${data.email}`);
});


// Fonction pour ajouter les notifications
function addNotification(message) {
    const li = document.createElement("li");
    li.textContent = `${new Date().toLocaleTimeString()} - ${message}`;
    notificationsEl.prepend(li); // ajouter en haut
}
