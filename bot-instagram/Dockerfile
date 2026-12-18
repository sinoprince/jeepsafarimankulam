FROM node:20-bookworm

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev && npx playwright install chromium --with-deps
COPY index.mjs ./

CMD ["npm", "start"]
