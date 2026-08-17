import request from 'supertest';
import type { DataSource } from 'typeorm';
import type { JWKSMock } from 'mock-jwks';
import app from '../../src/app.js';
import { AppDataSource } from '../../src/data-source.js';
import { ScreenSeat } from '../../src/modules/screenSeat/screenSeatEntity.js';
import { UserRole, SeatType } from '../../src/types/index.js';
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

const seatData = {
  rowLabel: 'A',
  seatNumber: 1,
  seatType: SeatType.STANDARD,
  positionX: 10.5,
  positionY: 20.25,
};

describe('POST /seats', () => {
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

  const adminToken = () => jwks.token({ sub: '1', role: UserRole.ADMIN });

  const createTheater = async () => {
    const response = await request(app)
      .post('/theaters')
      .set('Cookie', [`accessToken=${adminToken()}`])
      .send(theaterData);

    return response.body.id as number;
  };

  const createScreen = async (theaterId: number) => {
    const response = await request(app)
      .post('/screens')
      .set('Cookie', [`accessToken=${adminToken()}`])
      .send({ ...screenData, theaterId });

    return response.body.id as number;
  };

  const setup = async () => {
    const theaterId = await createTheater();
    const screenId = await createScreen(theaterId);
    return { theaterId, screenId };
  };

  describe("given a theater owner whose token carries the screen's theaterId", () => {
    it('should return 201 and persist the seat', async () => {
      const { theaterId, screenId } = await setup();
      const ownerToken = jwks.token({
        sub: '10',
        role: UserRole.MOVIE_THEATER_OWNER,
        theaterIds: [theaterId],
      });

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${ownerToken}`])
        .send({ ...seatData, screenId });

      expect(response.statusCode).toBe(201);
      expect(response.body).toHaveProperty('id');

      const seats = await connection.getRepository(ScreenSeat).find();
      expect(seats).toHaveLength(1);
      expect(seats[0]).toMatchObject({
        screenId,
        rowLabel: seatData.rowLabel,
        seatNumber: seatData.seatNumber,
        seatType: seatData.seatType,
        positionX: seatData.positionX,
        positionY: seatData.positionY,
      });
    });
  });

  describe('given an admin', () => {
    it("should return 201 for a screen not in the admin's theaterIds claim", async () => {
      const { screenId } = await setup();

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId });

      expect(response.statusCode).toBe(201);
    });

    it('should return 404 for a screenId that does not exist', async () => {
      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId: 999999 });

      expect(response.statusCode).toBe(404);
    });

    it('should accept a recliner seatType', async () => {
      const { screenId } = await setup();

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId, seatType: SeatType.RECLINER });

      expect(response.statusCode).toBe(201);
    });
  });

  describe("given a theater owner whose token doesn't carry the screen's theaterId", () => {
    it('should return 403 and not persist the seat', async () => {
      const { screenId } = await setup();
      const staleOwnerToken = jwks.token({ sub: '10', role: UserRole.MOVIE_THEATER_OWNER });

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${staleOwnerToken}`])
        .send({ ...seatData, screenId });

      expect(response.statusCode).toBe(403);

      const seats = await connection.getRepository(ScreenSeat).find();
      expect(seats).toHaveLength(0);
    });

    it('should return 404, not 403, when the screenId does not exist at all', async () => {
      const ownerToken = jwks.token({
        sub: '10',
        role: UserRole.MOVIE_THEATER_OWNER,
        theaterIds: [1],
      });

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${ownerToken}`])
        .send({ ...seatData, screenId: 999999 });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('given a duplicate seat', () => {
    it('should return 409 and not persist a second row for the same screen/row/seatNumber', async () => {
      const { screenId } = await setup();

      await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId });

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId });

      expect(response.statusCode).toBe(409);

      const seats = await connection.getRepository(ScreenSeat).find();
      expect(seats).toHaveLength(1);
    });
  });

  describe('given missing or invalid fields', () => {
    it.each([
      ['screenId is missing', { screenId: undefined }],
      ['rowLabel is missing', { rowLabel: '' }],
      ['seatNumber is not positive', { seatNumber: 0 }],
      ['seatType is missing', { seatType: '' }],
      ['seatType is not a recognised type', { seatType: 'vip' }],
      ['positionX is not a number', { positionX: 'abc' }],
      ['positionY is not a number', { positionY: 'abc' }],
    ])('should return 400 when %s', async (_label, overrides) => {
      const { screenId } = await setup();

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${adminToken()}`])
        .send({ ...seatData, screenId, ...overrides });

      expect(response.statusCode).toBe(400);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('given no or non-privileged access', () => {
    it('should return 401 when no token is provided', async () => {
      const response = await request(app)
        .post('/seats')
        .send({ ...seatData, screenId: 1 });

      expect(response.statusCode).toBe(401);
    });

    it('should return 403 when the caller is a regular user', async () => {
      const token = jwks.token({ sub: '1', role: UserRole.USER });

      const response = await request(app)
        .post('/seats')
        .set('Cookie', [`accessToken=${token}`])
        .send({ ...seatData, screenId: 1 });

      expect(response.statusCode).toBe(403);
    });
  });
});
