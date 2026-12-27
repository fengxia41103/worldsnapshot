# Development image: Vite dev server with hot reload. Not for production.
# Production is `npm run build` synced to S3 (see ARCHITECTURE.md).
FROM node:22-slim

USER node
WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Sources are bind-mounted by docker-compose.yml. These copies make the image runnable alone.
COPY --chown=node:node index.html vite.config.js eslint.config.js jsconfig.json .prettierrc.json .prettierignore ./
COPY --chown=node:node public ./public
COPY --chown=node:node src ./src

EXPOSE 3000
CMD ["npm", "run", "dev"]
