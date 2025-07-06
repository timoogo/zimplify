#!/usr/bin/env sh
set -e

# 1️⃣ Génère le client Prisma
npx prisma generate

# 2️⃣ Passe le contrôle au CMD
exec "$@"
