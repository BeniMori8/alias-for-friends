FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package.json ./
COPY server ./server
COPY src/components/settings/settings.constants.ts ./src/components/settings/
COPY src/components/BeniasBoard/types.ts ./src/components/BeniasBoard/
COPY src/consts/BeniasCards.ts ./src/consts/
COPY src/multiplayer/protocol.ts ./src/multiplayer/
USER node
EXPOSE 8080
CMD ["node", "server/start.ts"]
