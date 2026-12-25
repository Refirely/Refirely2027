FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY server.mjs orders.mjs library.mjs subscriptions.mjs processor.mjs dossier-email.mjs mail.mjs operations.mjs research.mjs http.mjs ./
COPY branding/ ./branding/
USER node
CMD ["node","server.mjs"]
