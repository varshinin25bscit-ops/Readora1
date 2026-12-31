FROM node:22-alpine

WORKDIR /app

COPY package.json schema.sql server.js ./
COPY *.html *.css *.js *.svg *.webmanifest ./

RUN mkdir -p /app/data

ENV PORT=8080
ENV HOST=0.0.0.0
ENV NODE_ENV=production
ENV READORA_DB_PATH=/app/data/readora.db

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1

CMD ["node", "server.js"]
