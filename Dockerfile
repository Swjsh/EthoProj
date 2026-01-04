# --- Stage 1: Build Frontend ---
FROM node:20-slim AS builder
WORKDIR /app
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install
COPY frontend/ ./frontend/
COPY .env .env
RUN cd frontend && npm run build

# --- Stage 2: Final Runner ---
FROM node:20-slim
WORKDIR /app

# Install Python 3 and dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Copy backend source and requirements
COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

# Copy built frontend from Stage 1
COPY --from=builder /app/frontend/.next ./frontend/.next
COPY --from=builder /app/frontend/public ./frontend/public
COPY --from=builder /app/frontend/package*.json ./frontend/
COPY --from=builder /app/frontend/node_modules ./frontend/node_modules
COPY --from=builder /app/frontend/next.config.ts ./frontend/

# Copy backend logic
COPY src/ ./src/

# Set environment variables
ENV NODE_ENV=production
ENV PORT=8080

# Cloud Run expects the app to listen on $PORT
EXPOSE 8080

# Start command
WORKDIR /app/frontend
CMD ["npm", "start"]
