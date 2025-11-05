# Multi-stage build for security and optimization
FROM node:20-alpine AS base

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app directory with proper ownership
RUN mkdir -p /app && chown -R node:node /app
WORKDIR /app

# Build stage
FROM base AS build

# Copy package files
COPY --chown=node:node package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application files
COPY --chown=node:node . .

# Production stage
FROM base AS production

# Set NODE_ENV
ENV NODE_ENV=production

# Copy dependencies from build stage
COPY --from=build --chown=node:node /app/node_modules ./node_modules

# Copy application code
COPY --chown=node:node . .

# Use non-root user
USER node

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start application
CMD ["node", "src/index.js"]
