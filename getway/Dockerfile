# Dockerfile pour API Gateway
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="api-gateway"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

ENV NODE_ENV=production
ENV GATEWAY_PORT=5000
ENV DISCOVERY_URL=http://service-discovery:4000

CMD ["node", "gateway.js"]
