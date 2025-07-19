# Use official Node.js image as the build environment
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the app
COPY . .

# Build the app (for Next.js use: npm run build)
RUN npm run build

# Production image
FROM node:18-alpine AS runner

WORKDIR /app

# Only copy necessary files for production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# If you have a custom server (e.g. server.js), copy it here as well
# COPY --from=builder /app/server.js ./server.js

EXPOSE 3001

# Start the app (for Next.js: npm run start)
CMD ["npm", "run", "start"]
