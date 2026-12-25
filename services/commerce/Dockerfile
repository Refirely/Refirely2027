FROM node:22-bookworm-slim
WORKDIR /app
COPY --chmod=0644 package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY --chmod=0644 edition.mjs server.mjs orders.mjs library.mjs subscriptions.mjs processor.mjs mail.mjs operations.mjs research.mjs http.mjs ./
USER node
CMD ["node","server.mjs"]
