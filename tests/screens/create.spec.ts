import request from 'supertest';
import type { DataSource } from 'typeorm';
import type { JWKSMock } from 'mock-jwks';
import app from '../../src/app.js';
import { AppDataSource } from '../../src/data-source.js';
import { Screen } from '../../src/modules/screen/screenEntity.js';
import { UserRole } from '../../src/types/index.js';
import { createJWKMock, JWKS_HOST } from '../utils.js';

const theaterData = {
  name: 'PVR Cinemas',
  city: 'Mumbai',
  state: 'Maharashtra',
  country: 'India',
  coordinates: { latitude: 19.076, longitude: 72.8777 },
};

const screenData = {
  name: 'Screen 1',
  projectionType: ['2D', 'IMAX'],
  numberOfSeats: 150,
  soundSystem: 'Dolby Atmos',
};

describe('POST /screens', () => {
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

  const createTheaterAs = async (sub: string, role: string) => {
    const token = jwks.token({ sub, role });

    const response = await request(app)
      .post('/theaters')
      .set('Cookie', [`accessToken=${token}`])
      .send(theaterData);

    return response.body.id as number;
  };

  describe('given a theater owner whose token carries the theaterId', () => {
    it('should return 201 and persist the screen', async () => {
      const theaterId = await createTheaterAs('10', UserRole.MOVIE_THEATER_OWNER);
      const ownerToken = jwks.token({
        sub: '10',
        role: UserRole.MOVIE_THEATER_OWNER,
        theaterIds: [theaterId],
      });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${ownerToken}`])
        .send({ ...screenData, theaterId });

      expect(response.statusCode).toBe(201);
      expect(response.body).toHaveProperty('id');

      const screens = await connection.getRepository(Screen).find();
      expect(screens).toHaveLength(1);
      expect(screens[0]).toMatchObject({
        name: screenData.name,
        theaterId,
        projectionType: screenData.projectionType,
        numberOfSeats: screenData.numberOfSeats,
        soundSystem: screenData.soundSystem,
      });
    });
  });

  describe('given an admin', () => {
    it("should return 201 for a theater not in the admin's theaterIds claim", async () => {
      const theaterId = await createTheaterAs('10', UserRole.MOVIE_THEATER_OWNER);
      const adminToken = jwks.token({ sub: '99', role: UserRole.ADMIN });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send({ ...screenData, theaterId });

      expect(response.statusCode).toBe(201);
    });

    it('should return 404 for a theaterId that does not exist', async () => {
      const adminToken = jwks.token({ sub: '1', role: UserRole.ADMIN });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send({ ...screenData, theaterId: 999999 });

      expect(response.statusCode).toBe(404);
    });
  });

  describe("given a theater owner whose token doesn't carry the theaterId", () => {
    it('should return 403 and not persist the screen, even for their own theater', async () => {
      const theaterId = await createTheaterAs('10', UserRole.MOVIE_THEATER_OWNER);
      // token wasn't refreshed after the theater was created, so it has no theaterIds claim yet
      const staleOwnerToken = jwks.token({ sub: '10', role: UserRole.MOVIE_THEATER_OWNER });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${staleOwnerToken}`])
        .send({ ...screenData, theaterId });

      expect(response.statusCode).toBe(403);

      const screens = await connection.getRepository(Screen).find();
      expect(screens).toHaveLength(0);
    });

    it("should return 403 for another owner's theaterId even if claimed", async () => {
      const theaterId = await createTheaterAs('10', UserRole.MOVIE_THEATER_OWNER);
      const otherOwnerToken = jwks.token({
        sub: '20',
        role: UserRole.MOVIE_THEATER_OWNER,
        theaterIds: [theaterId + 1000],
      });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${otherOwnerToken}`])
        .send({ ...screenData, theaterId });

      expect(response.statusCode).toBe(403);
    });
  });

  describe('given missing or invalid fields', () => {
    it.each([
      ['name is missing', { name: '' }],
      ['theaterId is missing', { theaterId: undefined }],
      ['projectionType is not an array', { projectionType: 'IMAX' }],
      ['projectionType is empty', { projectionType: [] }],
      ['projectionType has a non-string element', { projectionType: ['IMAX', 42] }],
      ['numberOfSeats is not positive', { numberOfSeats: 0 }],
      ['soundSystem is missing', { soundSystem: '' }],
    ])('should return 400 when %s', async (_label, overrides) => {
      const theaterId = await createTheaterAs('1', UserRole.ADMIN);
      const adminToken = jwks.token({ sub: '1', role: UserRole.ADMIN });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${adminToken}`])
        .send({ ...screenData, theaterId, ...overrides });

      expect(response.statusCode).toBe(400);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('given no or non-privileged access', () => {
    it('should return 401 when no token is provided', async () => {
      const response = await request(app)
        .post('/screens')
        .send({ ...screenData, theaterId: 1 });

      expect(response.statusCode).toBe(401);
    });

    it('should return 403 when the caller is a regular user', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.USER });

      const response = await request(app)
        .post('/screens')
        .set('Cookie', [`accessToken=${token}`])
        .send({ ...screenData, theaterId: 1 });

      expect(response.statusCode).toBe(403);
    });
  });
});
