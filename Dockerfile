# syntax=docker/dockerfile:1

# --- Dependencies ------------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- Build -------------------------------------------------------------------
FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Next.js inlines NEXT_PUBLIC_* values at build time, so they must be present
# during `npm run build`. Pass them as Docker build arguments. The defaults
# match the Mankulam booking deployment; override them per environment.
ARG NEXT_PUBLIC_APP_URL="https://book.mankulam.online"
ARG NEXT_PUBLIC_BUSINESS_PHONE="+919497178403"
ARG NEXT_PUBLIC_WHATSAPP_NUMBER="919497178403"
ARG NEXT_PUBLIC_BUSINESS_EMAIL="hello@mankulam.online"
ARG NEXT_PUBLIC_BUSINESS_ADDRESS="Mankulam, Munnar, Idukki, Kerala 685565"
ARG NEXT_PUBLIC_ADVANCE_PERCENT="20"
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_BUSINESS_PHONE=$NEXT_PUBLIC_BUSINESS_PHONE \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_BUSINESS_EMAIL=$NEXT_PUBLIC_BUSINESS_EMAIL \
    NEXT_PUBLIC_BUSINESS_ADDRESS=$NEXT_PUBLIC_BUSINESS_ADDRESS \
    NEXT_PUBLIC_ADVANCE_PERCENT=$NEXT_PUBLIC_ADVANCE_PERCENT

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- Runtime -----------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL=file:/data/mankulam.db
ENV DB_FILE=/data/mankulam.db

RUN apk add --no-cache openssl && mkdir -p /data

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000
VOLUME ["/data"]
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "start"]
