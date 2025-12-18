# Dockerfile pour Entry Point
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="entrypoint"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV GATEWAY_URL=http://gateway:5000
ENV DISCOVERY_URL=http://service-discovery:4000

CMD ["node", "./bin/www"]
