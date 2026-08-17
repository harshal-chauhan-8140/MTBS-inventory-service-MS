import type { Response } from 'express';
import type { AuthRequest } from '../../types/index.js';
import type { ScreenService } from './screenService.js';

export class ScreenController {
  constructor(private screenService: ScreenService) {}

  async create(req: AuthRequest, res: Response) {
    const { name, theaterId, projectionType, numberOfSeats, soundSystem } = req.body;

    const screen = await this.screenService.create(
      name,
      Number(theaterId),
      projectionType,
      Number(numberOfSeats),
      soundSystem,
    );

    res.status(201).json({
      id: screen.id,
    });
  }
}
