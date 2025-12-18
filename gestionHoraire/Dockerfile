# Dockerfile pour Service Horaires
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="service-horaires"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3002

ENV NODE_ENV=production
ENV PORT=3002
ENV MONGO_URI=mongodb://mongodb:27017/service_horaires
ENV DISCOVERY_URL=http://service-discovery:4000
ENV GATEWAY_URL=http://gateway:5000

CMD ["node", "src/server.js"]
