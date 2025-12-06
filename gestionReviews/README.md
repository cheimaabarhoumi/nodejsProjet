Reviews Microservice – Node.js + MongoDB

\==========================================

Microservice for handling movie reviews and review statistics, designed to be:

- Simple enough for beginners to learn Node.js and microservices
- Clean and structured enough for teaching / evaluation

This file is a plain-text version of the README explaining:

- what the project does
- how the code is organized
- how to run and test the service
- how to use each route

\----------------------------------------

[EN] English version

\----------------------------------------

1. Project goal

\---------------

This microservice is responsible for:

- Storing reviews for movies (Review collection)
- Storing aggregated stats per movie (ReviewStats collection)
- Providing:
- CRUD endpoints for reviews
- REST endpoints for:
- Stats of a movie (average rating + distribution)
- Top rated movies
- A user’s review stats

It is designed to be used in a microservices architecture, alongside other services like:

- movies-service (movie details)
- users-service (accounts, profiles)
- API gateway

1. Technologies used

\--------------------

- Node.js – runtime
- Express – HTTP server framework
- MongoDB – database
- Mongoose – ODM (models & schemas)
- dotenv – environment variables
- cors – allow cross-origin requests
- morgan – HTTP request logger
- nodemon (dev only) – auto-restart on code changes

1. Project structure & file explanations

\----------------------------------------

Project tree (simplified):

reviews-service/

├── server.js

├── .env

├── package.json

├── README.md / readme.txt

├── postman/

│   └── ReviewsMicroservice.postman\_collection.json

└── src/

├── config/

│   └── db.js

├── models/

│   ├── Review.js

│   └── ReviewStats.js

├── services/

│   └── statsService.js

├── controllers/

│   ├── reviewController.js

│   └── statsController.js

└── routes/

├── reviewRoutes.js

└── statsRoutes.js

Root files

\----------

- server.js

Main entry point of the service.

- Loads environment variables (dotenv)
- Connects to MongoDB
- Creates the Express app
- Configures global middlewares (cors, express.json(), morgan)
- Registers routes:
- /health
- /api/reviews
- /api/... for stats
- Starts the HTTP server on PORT

- .env

Configuration values that can change per environment. Example:

PORT=3000

MONGODB\_URI=mongodb://127.0.0.1:27017/reviews-db

- postman/ReviewsMicroservice.postman\_collection.json

Ready-to-use Postman collection to test all endpoints easily.

src/config/db.js

\----------------

Function connectDB() centralizes the MongoDB connection logic:

- uses mongoose.connect(process.env.MONGODB\_URI)
- called once from server.js before starting the Express server

src/models/Review.js

\--------------------

Defines the Review schema:

- filmId – string, required
- userId – string, required
- rating – number from 1 to 5
- comment – optional string
- timestamps – automatic createdAt, updatedAt

Each document represents a single user review for a movie.

src/models/ReviewStats.js

\-------------------------

Defines the ReviewStats schema:

- filmId – string, unique, required
- averageRating – number
- reviewCount – number

Each document stores aggregated information per movie so we don’t have to recalculate everything on every request.

src/services/statsService.js

\----------------------------

Contains the business logic to recalculate stats when reviews change.

- recalculateStatsForFilm(filmId):
- loads all reviews for that filmId
- computes:
- reviewCount
- averageRating
- updates or creates the corresponding ReviewStats document (upsert: true)

This function is called by the review controller after:

- creating a review
- updating a review
- deleting a review

src/controllers/reviewController.js

\-----------------------------------

Implements the CRUD operations for reviews.

- createReview(req, res)
- validates filmId, userId, rating
- creates a new Review document
- calls recalculateStatsForFilm(filmId)
- returns the created review (status 201)

- getReviews(req, res)
- optional query: ?filmId=...
- returns a list of reviews (filtered by filmId if provided)

- updateReview(req, res)
- finds review by id
- updates rating and/or comment
- saves the document
- calls recalculateStatsForFilm(filmId)

- deleteReview(req, res)
- finds review by id
- deletes it
- calls recalculateStatsForFilm(filmId)

Note: this controller directly uses Mongoose models and statsService.

We deliberately did NOT add a separate reviewService to keep things simple for beginners.

src/controllers/statsController.js

\----------------------------------

Implements the advanced stats features:

- getStatsForFilm(req, res)
- Route: GET /api/review-stats/:filmId
- reads base stats from ReviewStats (averageRating, reviewCount)
- reads all reviews for that filmId to build a rating distribution:

{ 1: count1, 2: count2, 3: ..., 4: ..., 5: ... }

- returns a combined object containing filmId, averageRating, reviewCount, distribution

- getTopFilms(req, res)
- Route: GET /api/review-stats/top?limit=10&minReviews=1
- reads from ReviewStats
- filters movies with at least minReviews reviews
- sorts by averageRating descending
- limits the number of results to limit

- getStatsForUser(req, res)
- Route: GET /api/users/:userId/review-stats
- fetches all reviews for a specific user
- calculates:
- reviewCount
- averageGivenRating
- distribution of ratings given by this user

src/routes/reviewRoutes.js

\--------------------------

Connects HTTP routes to reviewController:

- GET /api/reviews          -> getReviews
- POST /api/reviews         -> createReview
- PUT /api/reviews/:id      -> updateReview
- DELETE /api/reviews/:id   -> deleteReview

src/routes/statsRoutes.js

\-------------------------

Connects HTTP routes to statsController:

Important: the order of routes matters.

/ review-stats/top must be declared BEFORE /review-stats/:filmId.

- GET /api/review-stats/top         -> getTopFilms
- GET /api/review-stats/:filmId     -> getStatsForFilm
- GET /api/users/:userId/review-stats -> getStatsForUser

1. How to run the service

\-------------------------

1. Install dependencies

npm install

1. Configure .env

PORT=3000

MONGODB\_URI=mongodb://127.0.0.1:27017/reviews-db

Make sure MongoDB is running locally (or change the URI).

1. Start the service

Development mode (auto-reload with nodemon):

npm run dev

Normal mode:

npm start

Health check:

GET http://localhost:3000/health

Expected JSON response:

{ "status": "ok", "service": "reviews" }

1. Routes & how to use them (examples)

\--------------------------------------

1. Create a review

Request:

- Method: POST
- URL: http://localhost:3000/api/reviews
- Body (JSON):

{

"filmId": "film-1",

"userId": "user-1",

"rating": 5,

"comment": "Amazing movie!"

}

Response:

- Status: 201 Created
- JSON representing the created review.

1. Get reviews (optionally by film)

\------------------------------------

Request:

- Method: GET
- URL (all reviews):

http://localhost:3000/api/reviews

- URL (for a specific film):

http://localhost:3000/api/reviews?filmId=film-1

Response:

- Status: 200 OK
- JSON array of reviews.

1. Update a review

\-------------------

Request:

- Method: PUT
- URL: http://localhost:3000/api/reviews/<REVIEW\_ID>
- Body (JSON):

{

"rating": 4,

"comment": "Great, but not perfect."

}

Response:

- Status: 200 OK
- JSON representing the updated review.

1. Delete a review

\-------------------

Request:

- Method: DELETE
- URL: http://localhost:3000/api/reviews/<REVIEW\_ID>

Response:

- Status: 200 OK
- Body: { "message": "Avis supprimé" }

1. Get detailed stats for a film

\---------------------------------

Request:

- Method: GET
- URL: http://localhost:3000/api/review-stats/film-1

Response example:

{

"filmId": "film-1",

"averageRating": 4.3,

"reviewCount": 7,

"distribution": {

"1": 0,

"2": 1,

"3": 2,

"4": 2,

"5": 2

}

}

1. Get top rated films

\-----------------------

Request:

- Method: GET
- URL:

http://localhost:3000/api/review-stats/top?limit=5&minReviews=1

Response:

- Array of ReviewStats documents, sorted from best to worst average rating.

1. Get stats for a user

\------------------------

Request:

- Method: GET
- URL: http://localhost:3000/api/users/user-1/review-stats

Response example:

{

"userId": "user-1",

"reviewCount": 3,

"averageGivenRating": 4.33,

"distribution": {

"1": 0,

"2": 0,

"3": 1,

"4": 1,

"5": 1

}

}

1. Postman collection (how to use it)

\-------------------------------------

- File: postman/ReviewsMicroservice.postman\_collection.json

Steps:

1. Open Postman
1. Click Import
1. Select the collection file
1. Set the variable baseUrl to:

http://localhost:3000

1. Use the requests in this order:
- Health check
- Create review
- Get reviews for a film
- Get stats for a film
- Get top films
- Get stats for a user

7\. Why the code is structured this way (architecture)

\-----------------------------------------------------

- Separation of concerns:
- Models: database structure only
- Controllers: HTTP request handling
- Services: reusable business logic (stats)
- Routes: map URLs to controllers
- Simple Node.js style (no fancy abstractions):
- Easy to read for beginners
- Easy to extend in the future (you can add more services, middlewares, etc.)
- Microservice-ready:
- Runs independently on its own port
- Communicates via HTTP endpoints
- Can be plugged into an API gateway or other services

\----------------------------------------

[FR] Version française

\----------------------------------------

1. Objectif du projet

\---------------------

Ce microservice est responsable de :

- Stocker les avis sur les films (Review)
- Stocker les statistiques agrégées par film (ReviewStats)
- Fournir :
- des endpoints CRUD pour les avis
- des endpoints REST pour :
- les stats d’un film (note moyenne + distribution)
- le top des films les mieux notés
- les stats d’un utilisateur (comment il note les films)

Il est pensé pour être utilisé dans une architecture microservices,

avec par exemple :

- un service films-service
- un service users-service
- une API gateway

1. Technologies utilisées

\-------------------------

- Node.js – environnement d’exécution
- Express – framework HTTP
- MongoDB – base de données
- Mongoose – ODM (modèles & schémas)
- dotenv – variables d’environnement
- cors – autoriser les requêtes cross-origin
- morgan – logs HTTP
- nodemon (dev) – restart auto en développement

1. Structure du projet & rôle des fichiers

\------------------------------------------

- server.js

Point d’entrée principal : configure Express, connecte la base,

crée les routes, lance le serveur.

- .env

Contient la configuration qui peut changer selon l’environnement, par ex :

PORT=3000

MONGODB\_URI=mongodb://127.0.0.1:27017/reviews-db

- src/config/db.js

Fonction connectDB() qui se charge de connecter MongoDB via Mongoose.

- src/models/Review.js

Modèle d’un avis individuel sur un film (filmId, userId, rating, comment, etc.).

- src/models/ReviewStats.js

Modèle pour stocker les statistiques d’un film : averageRating, reviewCount.

- src/services/statsService.js

Contient la logique pour recalculer les stats d’un film à partir des avis existants.

- src/controllers/reviewController.js

Gère les endpoints CRUD sur les avis :

- POST /api/reviews
- GET /api/reviews
- PUT /api/reviews/:id
- DELETE /api/reviews/:id

- src/controllers/statsController.js

Gère les endpoints de stats :

- GET /api/review-stats/:filmId
- GET /api/review-stats/top
- GET /api/users/:userId/review-stats

- src/routes/reviewRoutes.js

Connecte les URL des avis aux fonctions du reviewController.

- src/routes/statsRoutes.js

Connecte les URL des stats aux fonctions du statsController.

1. Lancer le service

\--------------------

1) Installer les dépendances :

npm install

1) Configurer .env :

PORT=3000

MONGODB\_URI=mongodb://127.0.0.1:27017/reviews-db

1) Démarrer MongoDB (local ou autre).

1) Lancer en développement :

npm run dev

1) Vérifier :

GET http://localhost:3000/health

1. Endpoints & exemples d’utilisation

\-------------------------------------

- Créer un avis
- POST /api/reviews
- Corps JSON :

{

"filmId": "film-1",

"userId": "user-1",

"rating": 5,

"comment": "Excellent film !"

}

- Lister les avis
- GET /api/reviews
- GET /api/reviews?filmId=film-1

- Mettre à jour un avis
- PUT /api/reviews/:id

- Supprimer un avis
- DELETE /api/reviews/:id

- Stats d’un film
- GET /api/review-stats/film-1

- Top des films
- GET /api/review-stats/top?limit=5&minReviews=1

- Stats d’un utilisateur
- GET /api/users/user-1/review-stats

1. Collection Postman

\---------------------

- Fichier : postman/ReviewsMicroservice.postman\_collection.json

Étapes :

1. Ouvrir Postman
1. Cliquer sur Import
1. Sélectionner le fichier
1. Régler la variable baseUrl à :

http://localhost:3000

1. Lancer les requêtes une par une pour comprendre le fonctionnement.

7\. Pourquoi cette organisation ?

\--------------------------------

- Pédagogique : facile à lire pour un débutant
- Évolutive : on peut ajouter plus tard :
- un reviewService
- de l’authentification
- des middlewares
- Microservice-ready :
- service indépendant
- endpoints REST clairs
- prêt à être appelé par d’autres services
