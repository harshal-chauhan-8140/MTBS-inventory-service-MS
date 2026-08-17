import type { Repository } from 'typeorm';
import createHttpError from 'http-errors';
import type { ScreenSeat } from './screenSeatEntity.js';
import { isForeignKeyViolation, isUniqueViolation } from '../../utils/dbErrors.js';

export class ScreenSeatService {
  constructor(private screenSeatRepository: Repository<ScreenSeat>) {}

  async create(
    screenId: number,
    rowLabel: string,
    seatNumber: number,
    seatType: string,
    positionX: number,
    positionY: number,
  ) {
    try {
      return await this.screenSeatRepository.save({
        screenId,
        rowLabel,
        seatNumber,
        seatType,
        positionX,
        positionY,
      });
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw createHttpError(404, 'Screen not found');
      }
      if (isUniqueViolation(error)) {
        throw createHttpError(
          409,
          'A seat with this row and seat number already exists on this screen',
        );
      }
      throw createHttpError(500, 'Failed to store data in database');
    }
  }
}
