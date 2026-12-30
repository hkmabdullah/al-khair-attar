FROM node:24-bookworm-slim AS build
WORKDIR /opt/strapi
COPY package.json ./
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN npm install
COPY . .
ENV NODE_ENV=production
RUN npm run build
RUN npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
WORKDIR /opt/strapi
ENV NODE_ENV=production
COPY --from=build --chown=node:node /opt/strapi ./
USER node
EXPOSE 1337
CMD ["npm","run","start"]
