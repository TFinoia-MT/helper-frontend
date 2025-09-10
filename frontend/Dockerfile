# --- Stage 1: Build the Next.js app ---
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    COPY package*.json ./
    RUN npm install
    
    COPY . .
    RUN npm run build
    
    # --- Stage 2: Run the production build ---
    FROM node:20-alpine
    
    WORKDIR /app
    
    COPY --from=builder /app ./
    
    ENV NODE_ENV=production
    ENV PORT=8080
    EXPOSE 8080
    
    CMD ["npm", "start"]
    