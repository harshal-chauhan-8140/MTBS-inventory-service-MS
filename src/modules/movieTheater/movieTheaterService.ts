import type { Repository } from 'typeorm';
import createHttpError from 'http-errors';
import type { MovieTheater } from './movieTheaterEntity.js';

export class MovieTheaterService {
  constructor(private movieTheaterRepository: Repository<MovieTheater>) {}

  async create(
    name: string,
    city: string,
    state: string,
    country: string,
    latitude: number,
    longitude: number,
    ownerId: number,
  ) {
    try {
      return await this.movieTheaterRepository.save({
        name,
        city,
        state,
        country,
        latitude,
        longitude,
        ownerId,
      });
    } catch {
      throw createHttpError(500, 'Failed to store data in database');
    }
  }
}
