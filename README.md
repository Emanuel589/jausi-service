<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Docker

Requisito: tener Docker instalado (Docker Desktop o Docker Engine).

`docker-compose.yml` define tres servicios:

| Servicio | Puerto | Descripción |
|---|---|---|
| `postgres` | 5432 | PostgreSQL 17 con la base `jausi_dev` (contenedor `jausi-postgres`) |
| `migrate` | — | Aplica las migraciones pendientes y termina. Se ejecuta antes de `api` |
| `api` | 3000 | El backend, construido desde el `Dockerfile` (imagen `jausi-service:dev`) |

Al levantar todo, el orden es: `postgres` (espera a que esté sana) → `migrate` → `api`.

### Primera vez

```bash
git clone git@github.com:Emanuel589/jausi-service.git
cd jausi-service
cp .env.example .env          # obligatorio: Docker y la app leen la configuración de aquí
docker compose up -d --build  # construye la imagen, aplica migraciones y levanta todo
```

El backend de Docker queda en http://localhost:3000.

### Puertos

| Puerto | Qué | Variable en `.env` |
|---|---|---|
| 5432 | PostgreSQL (Docker) | `DB_PORT` |
| 3000 | Backend en Docker (`docker compose up`) | `API_DOCKER_PORT` |
| 3001 | Backend con `npm run start:dev` | `PORT` |

Al usar puertos distintos, los dos backends pueden estar encendidos a la vez. Ambos usan la misma base de datos.

### Comandos

```bash
docker compose up -d --build   # construir la imagen y levantar todo
docker compose up -d postgres  # levantar solo la base (para desarrollar con npm run start:dev)
docker compose logs -f api     # ver los logs del backend
docker compose ps              # ver el estado de los contenedores
docker compose down            # detener todo (los datos de la base se conservan)
docker compose down -v         # detener todo y BORRAR los datos de la base
```

Después de cambiar el código, vuelve a ejecutar `docker compose up -d --build` para que el contenedor `api` use la versión nueva.

### Desarrollo diario

Lo más cómodo es tener solo la base en Docker y el backend con recarga automática:

```bash
docker compose up -d postgres
npm install
npm run migration:run
npm run start:dev
```

El backend queda en http://localhost:3001 y se recarga solo al guardar. El contenedor `api` (puerto 3000) **no** se actualiza con tus cambios: es una imagen fija del código. Para actualizarlo, ejecuta `docker compose up -d --build`.

### Conexión a la base de datos

| Host | Puerto | Base | Usuario | Contraseña |
|---|---|---|---|---|
| localhost | 5432 | jausi_dev | jausi | jausi |

URL: `postgresql://jausi:jausi@localhost:5432/jausi_dev` (valores en `.env`).

Cada desarrollador tiene su propia base de datos local, que empieza vacía. Los datos no se comparten por el repositorio; la estructura de las tablas se comparte mediante migraciones.

## Configuración

Toda la configuración sale de variables de entorno (`.env` en local). La lista completa, con sus valores de ejemplo, está en [.env.example](.env.example).

La app valida las variables al arrancar ([src/config/env.ts](src/config/env.ts)). Si falta una obligatoria o tiene un formato incorrecto, no arranca y muestra cuáles son:

```
Invalid environment variables (check .env, see .env.example):
  - DB_PASSWORD: Invalid input: expected string, received undefined
```

Para añadir una variable nueva: agrégala al esquema en `src/config/env.ts` y a `.env.example`, y léela con `ConfigService`.

## Migraciones (TypeORM)

Las tablas **no** se crean automáticamente (`synchronize: false`): cada cambio en la base es un archivo de migración en [src/database/migrations/](src/database/migrations/) que se sube al repositorio. Así todos los desarrolladores y producción tienen la misma estructura.

```bash
# Generar una migración a partir de los cambios en las entidades (*.entity.ts)
npm run migration:generate -- src/database/migrations/CreateProducts

# Crear una migración vacía para escribirla a mano
npm run migration:create -- src/database/migrations/AddIndexToSales

npm run migration:run      # aplicar las migraciones pendientes
npm run migration:revert   # deshacer la última migración aplicada
npm run migration:show     # ver cuáles están aplicadas y cuáles pendientes
```

Revisa el SQL de cada migración generada antes de hacer commit. Las migraciones se aplican como un paso aparte (con `npm run migration:run` o con el servicio `migrate` de Docker), nunca desde cada instancia de la API al arrancar.

## Health checks

| Endpoint | Para qué | Respuesta |
|---|---|---|
| `GET /health` | *Liveness*: el proceso está vivo. No consulta la base | `200 {"status":"ok"}` |
| `GET /ready` | *Readiness*: puede atender peticiones. Comprueba la base de datos | `200`, o `503` si la base no responde |

Docker usa `/health` para marcar el contenedor `api` como `healthy`. Al detenerse (SIGTERM), la app responde `503` en `/ready` durante 2 segundos y luego cierra las conexiones de forma ordenada.

## Escalar la API

El servicio `api` no tiene un nombre de contenedor fijo, así que Docker puede crear varias réplicas. Para levantarlas detrás de un balanceador de carga (nginx, Traefik…), quita el mapeo de puertos de `api` en `docker-compose.yml` y expón solo el balanceador:

```bash
docker compose up -d --scale api=3
```

Con el mapeo de puerto actual (`API_DOCKER_PORT:3000`) solo puede haber una réplica, porque todas intentarían usar el mismo puerto del host.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

This project is already instrumented. To connect it, run this and approve the code it prints at [observe.nestjs.com/link](https://observe.nestjs.com/link) - signing up for free if you have no account:

```bash
$ npx @nestjs/observe link
```

It writes the app key and secret into `.env` and makes every `nest start` script (`start`, `start:dev`, `start:debug`) load it. In production, set `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment instead.

Or do it by hand: create an application and an API key at [observe.nestjs.com](https://observe.nestjs.com), and set the pair as `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment the app runs in.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
