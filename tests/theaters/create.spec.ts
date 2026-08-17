import request from 'supertest';
import type { DataSource } from 'typeorm';
import type { JWKSMock } from 'mock-jwks';
import app from '../../src/app.js';
import { AppDataSource } from '../../src/data-source.js';
import { MovieTheater } from '../../src/modules/movieTheater/movieTheaterEntity.js';
import { UserRole } from '../../src/types/index.js';
import { createJWKMock, JWKS_HOST } from '../utils.js';

const theaterData = {
  name: 'PVR Cinemas',
  city: 'Mumbai',
  state: 'Maharashtra',
  country: 'India',
  coordinates: { latitude: 19.076, longitude: 72.8777 },
};

describe('POST /theaters', () => {
  let connection: DataSource;
  let jwks: JWKSMock;

  beforeAll(async () => {
    jwks = createJWKMock(JWKS_HOST);
    connection = await AppDataSource.initialize();
  });

  beforeEach(async () => {
    jwks.start();
    await connection.dropDatabase();
    await connection.synchronize();
  });

  afterEach(() => {
    jwks.stop();
  });

  afterAll(async () => {
    await connection.destroy();
  });

  describe('given an admin or theater-owner token and valid fields', () => {
    it.each([
      ['admin', UserRole.ADMIN],
      ['theater owner', UserRole.MOVIE_THEATER_OWNER],
    ])('should return 201 for a %s token', async (_label, role) => {
      const token = jwks.token({ sub: '1', role });

      const response = await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(theaterData);

      expect(response.statusCode).toBe(201);
      expect(response.body).toHaveProperty('id');
    });

    it('should persist the theater with the fields sent', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.ADMIN });

      await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(theaterData);

      const theaters = await connection.getRepository(MovieTheater).find();

      expect(theaters).toHaveLength(1);
      expect(theaters[0]).toMatchObject({
        name: theaterData.name,
        city: theaterData.city,
        state: theaterData.state,
        country: theaterData.country,
        latitude: theaterData.coordinates.latitude,
        longitude: theaterData.coordinates.longitude,
      });
    });

    it("should store the authenticated user's id as ownerId", async () => {
      const token = jwks.token({ sub: '42', role: UserRole.ADMIN });

      await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(theaterData);

      const theaters = await connection.getRepository(MovieTheater).find();

      expect(theaters[0].ownerId).toBe(42);
    });

    it('should ignore any client-supplied ownerId and use the token subject instead', async () => {
      const token = jwks.token({ sub: '7', role: UserRole.ADMIN });

      await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send({ ...theaterData, ownerId: 999 });

      const theaters = await connection.getRepository(MovieTheater).find();

      expect(theaters[0].ownerId).toBe(7);
    });
  });

  describe('given missing or invalid fields', () => {
    it.each([
      ['name is missing', { ...theaterData, name: '' }],
      ['city is missing', { ...theaterData, city: '' }],
      ['state is missing', { ...theaterData, state: '' }],
      ['country is missing', { ...theaterData, country: '' }],
      [
        'latitude is out of range',
        { ...theaterData, coordinates: { ...theaterData.coordinates, latitude: 200 } },
      ],
      [
        'longitude is out of range',
        { ...theaterData, coordinates: { ...theaterData.coordinates, longitude: -200 } },
      ],
      ['coordinates is missing', { ...theaterData, coordinates: undefined }],
    ])('should return 400 when %s', async (_label, invalidBody) => {
      const token = jwks.token({ sub: '1', role: UserRole.ADMIN });

      const response = await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(invalidBody);

      expect(response.statusCode).toBe(400);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should not persist a theater when validation fails', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.ADMIN });

      await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send({ ...theaterData, name: '' });

      const theaters = await connection.getRepository(MovieTheater).find();
      expect(theaters).toHaveLength(0);
    });
  });

  describe('given no or non-privileged access', () => {
    it('should return 401 when no token is provided', async () => {
      const response = await request(app).post('/theaters').send(theaterData);

      expect(response.statusCode).toBe(401);
    });

    it('should return 403 when the caller is a regular user', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.USER });

      const response = await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(theaterData);

      expect(response.statusCode).toBe(403);
    });

    it('should not persist a theater when access is denied', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.USER });

      await request(app)
        .post('/theaters')
        .set('Cookie', [`accessToken=${token}`])
        .send(theaterData);

      const theaters = await connection.getRepository(MovieTheater).find();
      expect(theaters).toHaveLength(0);
    });
  });
});
