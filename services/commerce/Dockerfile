FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY transactional.mjs receipt-logo.png ./
RUN chmod 644 transactional.mjs receipt-logo.png
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY customers.mjs pilot.js pilot-config.json edition.mjs server.mjs orders.mjs library.mjs subscriptions.mjs processor.mjs mail.mjs operations.mjs research.mjs http.mjs ./
RUN chmod 0644 pilot.js *.json *.mjs
USER node
CMD ["node","server.mjs"]
