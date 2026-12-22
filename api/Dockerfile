FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY tsconfig.json ./
COPY src/ ./src/

# Build
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install Node.js runtime
RUN apk add --no-cache nodejs

# Copy built assets
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S rwaxvpn && \
    adduser -S rwaxvpn -u 1001 -G rwaxvpn

USER rwaxvpn

EXPOSE 3000 3001

CMD ["node", "dist/server.js"]
