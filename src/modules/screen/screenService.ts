import type { Repository } from 'typeorm';
import createHttpError from 'http-errors';
import type { Screen } from './screenEntity.js';
import { isForeignKeyViolation } from '../../utils/dbErrors.js';

export class ScreenService {
  constructor(private screenRepository: Repository<Screen>) {}

  async create(
    name: string,
    theaterId: number,
    projectionType: string[],
    numberOfSeats: number,
    soundSystem: string,
  ) {
    try {
      return await this.screenRepository.save({
        name,
        theaterId,
        projectionType,
        numberOfSeats,
        soundSystem,
      });
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw createHttpError(404, 'Theater not found');
      }
      throw createHttpError(500, 'Failed to store data in database');
    }
  }
}
