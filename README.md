# 🎬 Cinema Management System - Architecture Microservices

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18.x-green?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green?style=for-the-badge&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker)
![License](https://img.shields.io/badge/License-Academic-yellow?style=for-the-badge)

### Projet Académique - ESPRIT (École Supérieure Privée d'Ingénierie et de Technologies)

**Réalisé par** : Cheima barhoumi
**Encadré par** : oussema sellemi  
**Année Académique** : 2024-2025  
**Département** :  Informatique

---

</div>

## 📋 Table des Matières

1. [📖 Présentation du Projet](#-présentation-du-projet)
2. [🏗️ Architecture Microservices](#️-architecture-microservices)
3. [🔧 Technologies Utilisées](#-technologies-utilisées)
4. [📦 Services et Composants](#-services-et-composants)
5. [🔄 Diagramme de Communication](#-diagramme-de-communication)
6. [🚀 Installation et Démarrage](#-installation-et-démarrage)
7. [🐳 Déploiement Docker](#-déploiement-docker)
8. [📡 API Endpoints](#-api-endpoints)
9. [🧪 Tests](#-tests)
10. [📚 Documentation Technique](#-documentation-technique)

---

## 📖 Présentation du Projet

### Contexte Académique

Ce projet a été développé dans le cadre du cursus d'ingénieur à **ESPRIT** (École Supérieure Privée d'Ingénierie et de Technologies), ayant pour objectif de concevoir et développer une **plateforme complète de gestion de cinéma** basée sur une **architecture microservices moderne**.

### Objectifs Pédagogiques

- ✅ Maîtriser l'architecture microservices
- ✅ Implémenter des patterns de conception avancés
- ✅ Gérer la communication inter-services
- ✅ Mettre en place un système de Service Discovery
- ✅ Containeriser une application avec Docker
- ✅ Développer des API RESTful robustes
- ✅ Gérer l'authentification et l'autorisation JWT
- ✅ Implémenter des validations et des middlewares

### Vue d'Ensemble

Le **Cinema Management System** est une application web complète permettant la gestion intégrale d'un cinéma moderne. Elle couvre tous les aspects métiers : gestion des films, des salles, des horaires de projection, des réservations, des avis clients et de l'administration utilisateurs.

L'application est construite selon une **architecture microservices**, où chaque service est autonome, indépendant et communique via HTTP REST. Un API Gateway centralise les requêtes et un Service Discovery gère l'enregistrement dynamique des services.

---

## 🏗️ Architecture Microservices

### Schéma Global

```
                                    ┌─────────────────────┐
                                    │                     │
                                    │   Entry Point       │
                                    │   (Frontend)        │
                                    │   Port: 3000        │
                                    │                     │
                                    └──────────┬──────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────┐
                        │                                      │
                        │         API Gateway                  │
                        │         Port: 5000                   │
                        │   (Reverse Proxy & Load Balancer)   │
                        │                                      │
                        └───────────────┬──────────────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
                    ▼                   ▼                   ▼
          ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
          │  Service         │  │  Service         │  │  MongoDB        │
          │  Discovery       │  │  Entrypoint     │  │  Port: 27017    │
          │  Port: 4000      │  │  Port: 3000     │  │                 │
          └─────────────────┘  └─────────────────┘  └─────────────────┘
                    │
    ┌───────────────┼───────────────────────────────────────┐
    │               │               │               │       │       │
    ▼               ▼               ▼               ▼       ▼       ▼
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│ Users   │   │ Films   │   │ Horaires│   │ Réserva │   │ Reviews │   │ Salles  │
│ :3006   │   │ :3001   │   │ :3002   │   │ :3003   │   │ :3004   │   │ :3005   │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
     │             │             │             │             │             │
     └─────────────┴─────────────┴─────────────┴─────────────┴─────────────┘
                                      │
                                      ▼
                            ┌──────────────────┐
                            │   MongoDB        │
                            │   (Base de       │
                            │    données)      │
                            └──────────────────┘
```

### Principes Architecturaux

#### 1. **Séparation des Responsabilités**
Chaque microservice gère un domaine métier spécifique avec sa propre base de données.

#### 2. **Indépendance et Autonomie**
Les services peuvent être développés, déployés et scalés indépendamment.

#### 3. **Communication via HTTP/REST**
Communication inter-services via API REST standardisées.

#### 4. **Service Discovery**
Enregistrement et découverte dynamique des services.

#### 5. **API Gateway**
Point d'entrée unique pour toutes les requêtes client.

---

## 🔧 Technologies Utilisées

### Backend
| Technologie | Version | Utilisation |
|-------------|---------|-------------|
| **Node.js** | 18.x | Runtime JavaScript côté serveur |
| **Express.js** | 4.x | Framework web pour API REST |
| **MongoDB** | 7.0 | Base de données NoSQL |
| **Mongoose** | 8.x | ODM pour MongoDB |
| **JWT** | 9.x | Authentification par tokens |
| **Bcrypt** | 5.x | Hachage des mots de passe |
| **Socket.IO** | 4.x | Communication temps réel |
| **Axios** | 1.x | Client HTTP pour communication inter-services |

### DevOps & Infrastructure
| Technologie | Version | Utilisation |
|-------------|---------|-------------|
| **Docker** | 24.x | Containerisation |
| **Docker Compose** | 2.x | Orchestration multi-conteneurs |
| **Nodemon** | 3.x | Hot-reload en développement |
| **dotenv** | 16.x | Gestion des variables d'environnement |

### Outils de Développement
- **Postman** - Tests API
- **Git** - Contrôle de version
- **VS Code** - Environnement de développement

---

## 📦 Services et Composants

### 🌐 1. API Gateway (`gateway`)
**Port** : 5000  
**Rôle** : Point d'entrée unique de l'application

#### Responsabilités
- ✅ Routage des requêtes vers les microservices appropriés
- ✅ Load balancing automatique
- ✅ Gestion centralisée des erreurs
- ✅ Logging des requêtes

#### Routes Gérées
```javascript
/api/films       → service-films
/api/genres      → service-films
/api/horaires    → service-horaires
/api/projections → service-horaires
/api/reservations → service-reservations
/api/tickets     → service-reservations
/api/reviews     → service-reviews
/api/rooms       → service-salles
/api/seats       → service-salles
/api/users       → service-users
```

---

### 🔍 2. Service Discovery
**Port** : 4000  
**Rôle** : Registre dynamique des microservices

#### Responsabilités
- ✅ Enregistrement des services au démarrage
- ✅ Health checks périodiques
- ✅ Gestion du statut des services (active/inactive)
- ✅ Fournir la liste des services disponibles

#### Endpoints
```
POST   /register        - Enregistrer un service
POST   /unregister      - Désenregistrer un service
GET    /services        - Liste de tous les services
GET    /services/:name  - Informations d'un service spécifique
GET    /health          - Health check
```

---

### 👥 3. Service Users (`service-users`)
**Port** : 3006  
**Database** : `service_users`

#### Responsabilités
- ✅ Authentification et autorisation (JWT)
- ✅ Gestion des utilisateurs (CRUD)
- ✅ Gestion des rôles (admin, user)
- ✅ Vérification par email
- ✅ Réinitialisation de mot de passe
- ✅ Dashboard administrateur
- ✅ Communication temps réel (Socket.IO)

#### Modèle de Données
```javascript
User {
  nom: String,
  prenom: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: 'user', 'admin'),
  isVerified: Boolean,
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### Endpoints Principaux
```
POST   /api/users/register       - Inscription
POST   /api/users/login          - Connexion
GET    /api/users/profile        - Profil utilisateur (Auth)
PUT    /api/users/profile        - Mettre à jour profil (Auth)
GET    /api/users                - Liste utilisateurs (Admin)
DELETE /api/users/:id            - Supprimer utilisateur (Admin)
POST   /api/users/verify-email   - Vérifier email
POST   /api/users/forgot-password - Mot de passe oublié
POST   /api/users/reset-password  - Réinitialiser mot de passe
```

---

### 🎬 4. Service Films (`service-films`)
**Port** : 3001  
**Database** : `service_films`

#### Responsabilités
- ✅ Gestion des films (CRUD)
- ✅ Gestion des genres (CRUD)
- ✅ Recherche et filtrage
- ✅ Statistiques sur les films

#### Modèles de Données

**Film**
```javascript
Film {
  titre: String (required),
  description: String,
  duree: Number (minutes),
  genre: ObjectId (ref: Genre),
  realisateur: String,
  acteurs: [String],
  dateSortie: Date,
  affiche: String (URL),
  bandeAnnonce: String (URL),
  note: Number (0-10),
  createdAt: Date,
  updatedAt: Date
}
```

**Genre**
```javascript
Genre {
  name: String (unique, required),
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### Endpoints Principaux
```
# Films
GET    /api/films           - Liste des films
GET    /api/films/:id       - Détails d'un film
POST   /api/films           - Créer un film (Auth)
PUT    /api/films/:id       - Modifier un film (Auth)
DELETE /api/films/:id       - Supprimer un film (Admin)
GET    /api/films/stats     - Statistiques

# Genres
GET    /api/genres          - Liste des genres
GET    /api/genres/:id      - Détails d'un genre
POST   /api/genres          - Créer un genre (Admin)
PUT    /api/genres/:id      - Modifier un genre (Admin)
DELETE /api/genres/:id      - Supprimer un genre (Admin)
```

---

### ⏰ 5. Service Horaires (`service-horaires`)
**Port** : 3002  
**Database** : `service_horaires`

#### Responsabilités
- ✅ Gestion des horaires de projection
- ✅ Planification des séances
- ✅ Recherche multi-critères
- ✅ Export des données (CSV)
- ✅ Gestion des conflits d'horaires

#### Endpoints Principaux
```
GET    /api/horaires              - Liste des horaires
GET    /api/horaires/:id          - Détails d'un horaire
POST   /api/horaires              - Créer un horaire (Admin)
PUT    /api/horaires/:id          - Modifier un horaire (Admin)
DELETE /api/horaires/:id          - Supprimer un horaire (Admin)
GET    /api/projections           - Liste des projections
GET    /api/search                - Recherche multi-critères
```

---

### 🎟️ 6. Service Réservations (`service-reservations`)
**Port** : 3003  
**Database** : `cinema`

#### Responsabilités
- ✅ Gestion des réservations
- ✅ Gestion des tickets
- ✅ Vérification de disponibilité
- ✅ Annulation de réservations
- ✅ Historique des réservations

#### Endpoints Principaux
```
GET    /api/reservations          - Liste des réservations (Auth)
GET    /api/reservations/:id      - Détails d'une réservation (Auth)
POST   /api/reservations          - Créer une réservation (Auth)
PUT    /api/reservations/:id      - Modifier une réservation (Auth)
DELETE /api/reservations/:id      - Annuler une réservation (Auth)
GET    /api/tickets               - Liste des tickets (Auth)
```

---

### ⭐ 7. Service Reviews (`service-reviews`)
**Port** : 3004  
**Database** : `reviews-db`

#### Responsabilités
- ✅ Gestion des avis clients
- ✅ Notation des films (1-5 étoiles)
- ✅ Modération des avis
- ✅ Statistiques des avis

#### Endpoints Principaux
```
GET    /api/reviews              - Liste des avis
GET    /api/reviews/:id          - Détails d'un avis
POST   /api/reviews              - Créer un avis (Auth)
PUT    /api/reviews/:id          - Modifier un avis (Auth)
DELETE /api/reviews/:id          - Supprimer un avis (Auth/Admin)
GET    /api/reviews/film/:filmId - Avis par film
POST   /api/reviews/:id/approve  - Approuver un avis (Admin)
```

---

### 🏢 8. Service Salles (`service-salles`)
**Port** : 3005  
**Database** : `cinema_management`

#### Responsabilités
- ✅ Gestion des salles de cinéma
- ✅ Gestion des sièges
- ✅ Configuration des salles
- ✅ Calcul dynamique des prix
- ✅ Historique des modifications

#### Endpoints Principaux
```
GET    /api/rooms                - Liste des salles
GET    /api/rooms/:id            - Détails d'une salle
POST   /api/rooms                - Créer une salle (Admin)
PUT    /api/rooms/:id            - Modifier une salle (Admin)
DELETE /api/rooms/:id            - Supprimer une salle (Admin)
GET    /api/seats                - Liste des sièges
GET    /api/seats/room/:roomId   - Sièges par salle
```

---

## 🔄 Diagramme de Communication

### Flux de Requête Typique

```
┌─────────┐      ┌─────────┐      ┌──────────────┐      ┌──────────┐
│ Client  │─────▶│ Gateway │─────▶│   Service    │─────▶│ MongoDB  │
│ (3000)  │      │ (5000)  │      │  Discovery   │      │ (27017)  │
└─────────┘      └─────────┘      │   (4000)     │      └──────────┘
                        │          └──────────────┘
                        │
                        ├─────────────────┬─────────────────┐
                        ▼                 ▼                 ▼
                 ┌───────────┐     ┌───────────┐    ┌───────────┐
                 │  Service  │     │  Service  │    │  Service  │
                 │   Users   │     │   Films   │    │  Horaires │
                 │  (3006)   │     │  (3001)   │    │  (3002)   │
                 └───────────┘     └───────────┘    └───────────┘
                        │                 │                 │
                        └─────────────────┴─────────────────┘
                                        │
                                        ▼
                                 ┌──────────┐
                                 │ MongoDB  │
                                 │ (27017)  │
                                 └──────────┘
```

### Scénario : Création d'une Réservation

```
1. Client envoie POST /api/reservations au Gateway (5000)
2. Gateway consulte Service Discovery (4000) pour trouver service-reservations
3. Gateway route la requête vers service-reservations (3003)
4. service-reservations vérifie les sièges disponibles
5. service-reservations contacte service-horaires pour vérifier la projection
6. service-reservations crée la réservation dans MongoDB
7. service-reservations génère des tickets
8. Réponse remonte via Gateway vers le Client
```

---

## 🚀 Installation et Démarrage

### Prérequis

- **Node.js** >= 18.x
- **MongoDB** >= 7.0 (ou Docker)
- **npm** >= 9.x
- **Docker** (optionnel mais recommandé)
- **Git**

---

## 🐳 Déploiement Docker (Recommandé)

### 1️⃣ Installer Docker Desktop

Télécharger depuis : https://www.docker.com/products/docker-desktop

### 2️⃣ Vérifier l'Installation
```bash
docker --version
docker-compose --version
```

### 3️⃣ Construire les Images
```bash
# À la racine du projet
docker-compose build
```

### 4️⃣ Démarrer Tous les Services
```bash
# Démarrage en mode détaché (background)
docker-compose up -d
```

### 5️⃣ Vérifier l'État des Services
```bash
# Voir tous les conteneurs
docker-compose ps

# Voir les logs
docker-compose logs -f
```

### 6️⃣ Accéder aux Services

| Service | URL | Description |
|---------|-----|-------------|
| **Entry Point** | http://localhost:3000 | Interface web |
| **API Gateway** | http://localhost:5000 | API principale |
| **Service Discovery** | http://localhost:4000/services | Liste des services |
| Service Users | http://localhost:3006 | API Users |
| Service Films | http://localhost:3001 | API Films |
| Service Horaires | http://localhost:3002 | API Horaires |
| Service Réservations | http://localhost:3003 | API Réservations |
| Service Reviews | http://localhost:3004 | API Reviews |
| Service Salles | http://localhost:3005 | API Salles |
| **MongoDB** | mongodb://admin:admin123@localhost:27017 | Base de données |

### 7️⃣ Arrêter les Services
```bash
# Arrêter tous les services
docker-compose stop

# Arrêter et supprimer les conteneurs
docker-compose down

# Arrêter et supprimer conteneurs + volumes (⚠️ Supprime les données)
docker-compose down -v
```

### 8️⃣ Commandes Utiles

```bash
# Redémarrer tous les services
docker-compose restart

# Redémarrer un service spécifique
docker-compose restart service-users

# Voir les logs d'un service
docker-compose logs service-users

# Reconstruire et redémarrer
docker-compose up -d --build

# Accéder à MongoDB
docker-compose exec mongodb mongosh -u admin -p admin123
```

---

## 📡 API Endpoints

### Tests Rapides

#### Health Checks
```bash
# Service Discovery
curl http://localhost:4000/health

# Gateway
curl http://localhost:5000/health

# Liste des services enregistrés
curl http://localhost:4000/services
```

#### Exemples de Requêtes

**1. Créer un Genre**
```bash
curl -X POST http://localhost:5000/api/genres \
  -H "Content-Type: application/json" \
  -d '{"name":"Action","description":"Films d action"}'
```

**2. Créer un Utilisateur**
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"nom":"Dupont","email":"test@test.com","password":"Test1234!"}'
```

**3. Lister les Films**
```bash
curl http://localhost:5000/api/films
```

### Collection Postman

Une collection Postman complète est disponible : **`Cinema-Microservices-READY.postman_collection.json`**

Pour l'utiliser :
1. Ouvrir Postman
2. Cliquer sur **Import**
3. Sélectionner le fichier `Cinema-Microservices-READY.postman_collection.json`
4. Tous les endpoints sont prêts à tester !

---

## 🧪 Tests

### Health Checks Complets

```bash
# Vérifier Service Discovery
curl http://localhost:4000/health

# Vérifier Gateway
curl http://localhost:5000/health

# Vérifier tous les services enregistrés
curl http://localhost:4000/services | json_pp
```

### Tests avec Postman

1. Importer la collection Postman fournie
2. Tester les endpoints dans l'ordre :
   - Health checks
   - Création d'utilisateur
   - Connexion
   - CRUD des différentes ressources

---

## 📚 Documentation Technique

### Structure du Projet

```
cinema-microservices/
│
├── service-discovery/          # Service de découverte (Port 4000)
├── getway/                     # API Gateway (Port 5000)
├── user/                       # Service Users (Port 3006)
├── gestionFilm/                # Service Films (Port 3001)
├── gestionHoraire/             # Service Horaires (Port 3002)
├── gestionReservation/         # Service Réservations (Port 3003)
├── gestionReviews/             # Service Reviews (Port 3004)
├── gestionSalles/              # Service Salles (Port 3005)
├── entrypoint/                 # Point d'entrée web (Port 3000)
│
├── docker-compose.yml          # Configuration Docker Compose
├── DOCKER-GUIDE.md            # Guide Docker complet
├── ARCHITECTURE-MICROSERVICES.md
├── Cinema-Microservices-READY.postman_collection.json
└── README.md                   # Ce fichier
```

### Patterns Utilisés

- **API Gateway Pattern** - Point d'entrée unique
- **Service Discovery Pattern** - Découverte dynamique des services
- **Database per Service** - Base de données dédiée par service
- **Authentication Token Pattern** - JWT pour l'authentification
- **Health Check Pattern** - Surveillance des services

---

## 🔒 Sécurité

### Mesures Implémentées

- ✅ **Hachage des mots de passe** avec bcrypt
- ✅ **Authentification JWT** sécurisée
- ✅ **Validation des entrées** sur toutes les routes
- ✅ **Gestion des rôles** (user, admin)
- ✅ **Protection contre les injections** avec Mongoose
- ✅ **Variables d'environnement** pour les secrets

---

## 🐛 Dépannage

### Service ne démarre pas
```bash
docker-compose logs service-users
docker-compose restart service-users
```

### MongoDB non accessible
```bash
docker-compose logs mongodb
docker-compose restart mongodb
```

### Port déjà utilisé
```bash
# Windows
netstat -ano | findstr :3000

# Modifier dans docker-compose.yml
```

---

## 📊 Monitoring

### Visualiser les Logs
```bash
# Tous les services
docker-compose logs -f

# Service spécifique
docker-compose logs -f service-users

# 100 dernières lignes
docker-compose logs --tail=100
```

### Statistiques
```bash
docker stats
docker-compose ps
```

---

## 👥 Équipe

### Développeur
- **Chaima Barhoumi** -
- - **Rania jandoubi** -
- - **Hareb cheridy** -
- - **Eya abassi** -
- - **Taha haj sghayer** -
- - **Youssef ben rajab** -

### Encadrement
- **Oussema sellemi** - Supervision académique

### Institution
- **ESPRIT** - École Supérieure Privée d'Ingénierie et de Technologies
- **Année** : 2024-2025

---

## 📄 Licence

**Projet Académique - ESPRIT**  
Développé à des fins pédagogiques  
Copyright © 2024-2025

---

<div align="center">

### ⭐ Merci d'avoir consulté ce projet ! ⭐

**Développé avec ❤️ dans le cadre du cursus ESPRIT**

---

**Année Académique 2024-2025**

</div>

