# Dockerfile pour Service Reservations
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="service-reservations"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3003

ENV NODE_ENV=production
ENV PORT=3003
ENV MONGO_URI=mongodb://mongodb:27017/cinema
ENV DISCOVERY_URL=http://service-discovery:4000

CMD ["node", "app.js"]
