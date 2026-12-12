import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Needs the database with migrations applied:
//   docker compose up -d postgres && npm run migration:run
describe('TestBack CRUD (e2e)', () => {
  let app: INestApplication<App>;
  const created: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    for (const id of created) {
      await request(app.getHttpServer()).delete(`/test-back/${id}`);
    }
    await app.close();
  });

  it('creates, reads, updates and deletes a record', async () => {
    const server = app.getHttpServer();

    const createRes = await request(server)
      .post('/test-back')
      .send({ fecha: '2026-12-12', nombre: '  E2E  ' })
      .expect(201);
    const id: string = createRes.body.id;
    created.push(id);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(createRes.body).toEqual({ id, fecha: '2026-12-12', nombre: 'E2E' });

    await request(server)
      .get(`/test-back/${id}`)
      .expect(200)
      .expect({ id, fecha: '2026-12-12', nombre: 'E2E' });

    const list = await request(server).get('/test-back').expect(200);
    expect(list.body).toContainEqual({
      id,
      fecha: '2026-12-12',
      nombre: 'E2E',
    });

    await request(server)
      .patch(`/test-back/${id}`)
      .send({ nombre: 'E2E editado' })
      .expect(200)
      .expect({ id, fecha: '2026-12-12', nombre: 'E2E editado' });

    await request(server).delete(`/test-back/${id}`).expect(204);
    await request(server).get(`/test-back/${id}`).expect(404);
    await request(server).delete(`/test-back/${id}`).expect(404);
  });

  it('answers 404 for an unknown id', async () => {
    const unknown = '00000000-0000-4000-8000-000000000000';
    await request(app.getHttpServer()).get(`/test-back/${unknown}`).expect(404);
    await request(app.getHttpServer())
      .patch(`/test-back/${unknown}`)
      .send({ nombre: 'x' })
      .expect(404);
  });

  it.each([
    ['missing nombre', { fecha: '2026-12-12' }],
    ['invalid fecha', { fecha: '12/12/2026', nombre: 'x' }],
    ['impossible fecha', { fecha: '2026-02-30', nombre: 'x' }],
    ['fecha with time', { fecha: '2026-12-12T10:00:00Z', nombre: 'x' }],
    ['numeric nombre', { fecha: '2026-12-12', nombre: 123 }],
    ['blank nombre', { fecha: '2026-12-12', nombre: '   ' }],
    ['unknown field', { fecha: '2026-12-12', nombre: 'x', id: 'abc' }],
  ])('rejects a body with %s (400)', async (_case, body) => {
    await request(app.getHttpServer())
      .post('/test-back')
      .send(body)
      .expect(400);
  });

  it('rejects an empty or null update and a non-UUID id (400)', async () => {
    const server = app.getHttpServer();
    const id = '00000000-0000-4000-8000-000000000000';
    await request(server).patch(`/test-back/${id}`).send({}).expect(400);
    await request(server)
      .patch(`/test-back/${id}`)
      .send({ nombre: null })
      .expect(400);
    await request(server).get('/test-back/abc').expect(400);
  });
});
