FROM node:20

WORKDIR /app

# 1. Seuls les package*.json pour le cache
COPY package*.json ./
RUN npm install

# 2. On copie le schéma Prisma
COPY prisma ./prisma

# 3. On génère le client (schema présent)
RUN npx prisma generate

# 4. On copie tout le reste du code
COPY . .

# 5. Les droits et entrypoint comme avant
RUN chmod +x entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./entrypoint.sh"]
CMD ["npm", "run", "dev"]
