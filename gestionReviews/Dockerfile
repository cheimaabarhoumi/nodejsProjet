# Dockerfile pour Service Reviews
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="service-reviews"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3004

ENV NODE_ENV=production
ENV PORT=3004
ENV MONGO_URI=mongodb://mongodb:27017/reviews-db
ENV DISCOVERY_URL=http://service-discovery:4000

CMD ["node", "server.js"]
