# Dockerfile pour Service Discovery
FROM node:18-alpine

# Métadonnées
LABEL maintainer="cinema-microservices"
LABEL service="service-discovery"

# Créer le répertoire de l'application
WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances en production
RUN npm ci --only=production

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 4000

# Variable d'environnement par défaut
ENV NODE_ENV=production
ENV DISCOVERY_PORT=4000

# Commande de démarrage
CMD ["node", "server.js"]
