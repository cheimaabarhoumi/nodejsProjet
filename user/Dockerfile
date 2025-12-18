# Dockerfile pour Service Users
FROM node:18-alpine

LABEL maintainer="cinema-microservices"
LABEL service="service-users"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3006

ENV NODE_ENV=production
ENV PORT=3006
ENV MONGO_URI=mongodb://mongodb:27017/service_users
ENV DISCOVERY_URL=http://service-discovery:4000
ENV JWT_SECRET=your_jwt_secret_key_change_in_production

CMD ["node", "src/app.js"]
