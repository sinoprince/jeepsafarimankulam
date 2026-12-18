FROM node:20-alpine

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY index.mjs ./

ENV AUTH_DIR=/auth
RUN mkdir -p /auth

CMD ["npm", "start"]
