import { validationResult } from 'express-validator';
import type { Response } from 'express';
import type { AuthRequest } from '../../types/index.js';
import type { MovieTheaterService } from './movieTheaterService.js';

export class MovieTheaterController {
  constructor(private movieTheaterService: MovieTheaterService) {}

  async create(req: AuthRequest, res: Response) {
    const { name, city, state, country, coordinates } = req.body;

    const result = validationResult(req);
    if (!result.isEmpty()) {
      return res.status(400).json({
        errors: result.array(),
      });
    }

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

    res.status(201).json({
      id: theater.id,
    });
  }
}
