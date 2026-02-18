<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="200" alt="Nest Logo" /></a>
</p>


## Installation

```bash
$ npm install
```

## Execution of docker to install databases if you need run locally database run the second command

```bash
docker-compose up -d o 
docker compose -f docker-compose.dev.yml up -d
```

## Create archive .env to environment variables


## Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```
<!-- docker buildx build `
--platform linux/amd64,linux/arm64 `
-t kompile/trafficsoft:0.0.1 --push . -->

<!-- docker buildx build `
--platform linux/amd64,linux/arm64 `
-t kompile/t2-micro-user:0.0.2-dev --push . -->


## Stay in touch

- Author - [Kamil Myśliwiec](https://kamilmysliwiec.com)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](LICENSE).

## Deploy serverless

```bash
# unit tests
$ serverless deploy

```