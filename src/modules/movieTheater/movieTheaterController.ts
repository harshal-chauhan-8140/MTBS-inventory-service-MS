import type { Response } from 'express';
import type { AuthRequest } from '../../types/index.js';
import type { MovieTheaterService } from './movieTheaterService.js';
import { config } from '../../config/index.js';

async function notifyUserServiceOfNewTheater(ownerId: number, theaterId: number) {
  try {
    const response = await fetch(`${config.USER_SERVICE_URL}/users/${ownerId}/theaters`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': config.INTERNAL_SERVICE_SECRET,
      },
      body: JSON.stringify({ theaterId }),
    });

    if (!response.ok) {
      console.error(`Failed to sync theaterId ${theaterId} to user-service: ${response.status}`);
    }
  } catch (error) {
    console.error(`Failed to reach user-service to sync theaterId ${theaterId}`, error);
  }
}

export class MovieTheaterController {
  constructor(private movieTheaterService: MovieTheaterService) {}

  async create(req: AuthRequest, res: Response) {
    const { name, city, state, country, coordinates } = req.body;
    const ownerId = Number(req.auth?.sub);

    const theater = await this.movieTheaterService.create(
      name,
      city,
      state,
      country,
      Number(coordinates.latitude),
      Number(coordinates.longitude),
      ownerId,
    );

    await notifyUserServiceOfNewTheater(ownerId, theater.id);

    res.status(201).json({
      id: theater.id,
    });
  }
}
