import type { Response } from 'express';
import type { AuthRequest } from '../../types/index.js';
import type { ScreenSeatService } from './screenSeatService.js';

export class ScreenSeatController {
  constructor(private screenSeatService: ScreenSeatService) {}

  async create(req: AuthRequest, res: Response) {
    const { screenId, rowLabel, seatNumber, seatType, positionX, positionY } = req.body;

    const seat = await this.screenSeatService.create(
      Number(screenId),
      rowLabel,
      Number(seatNumber),
      seatType,
      Number(positionX),
      Number(positionY),
    );

    res.status(201).json({
      id: seat.id,
    });
  }
}
