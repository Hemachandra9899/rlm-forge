FROM node:22-alpine

WORKDIR /app

COPY apps/api/package.json ./
RUN npm install

COPY prisma ./prisma
COPY apps/api/src ./src
COPY apps/api/tsconfig.json ./
COPY apps/api/prisma.config.ts ./

RUN npx prisma generate

EXPOSE 8000

CMD ["npm", "run", "dev"]
