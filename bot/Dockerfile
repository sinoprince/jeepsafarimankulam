FROM node:20-bookworm

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev && npx playwright install chromium --with-deps
COPY index.mjs instagram.mjs shared.mjs ./

ENV AUTH_DIR=/auth
RUN mkdir -p /auth

CMD ["npm", "start"]
