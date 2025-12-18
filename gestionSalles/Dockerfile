# Dockerfile pour Service Salles
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="service-salles"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3005

ENV NODE_ENV=production
ENV PORT=3005
ENV SERVICE_SALLES_PORT=3005
ENV MONGO_URI=mongodb://mongodb:27017/cinema_management
ENV DISCOVERY_URL=http://service-discovery:4000

CMD ["node", "server.js"]
