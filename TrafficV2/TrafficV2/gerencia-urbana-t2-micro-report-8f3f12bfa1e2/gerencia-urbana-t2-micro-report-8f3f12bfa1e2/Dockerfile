FROM node:19-alpine3.15 AS dev
WORKDIR /report
COPY package.json ./
RUN npm install
CMD [ "npm","run","start:dev" ]


FROM node:19-alpine3.15 AS dev-deps
WORKDIR /report
COPY package.json package.json
RUN npm install --only=dev


FROM node:19-alpine3.15 AS builder
WORKDIR /report
COPY --from=dev-deps /report/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:19-alpine3.15 AS prod-deps
WORKDIR /report
COPY package.json package.json
RUN npm install --only=prod


FROM node:19-alpine3.15 AS prod
EXPOSE 3000
WORKDIR /report
COPY --from=prod-deps /report/node_modules ./node_modules
COPY --from=builder /report/dist ./dist

CMD [ "node","dist/main.js"]