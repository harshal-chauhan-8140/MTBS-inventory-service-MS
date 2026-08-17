import type { Response, NextFunction } from 'express';
import type { Repository } from 'typeorm';
import createHttpError from 'http-errors';
import type { AuthRequest } from '../../types/index.js';
import { UserRole } from '../../types/index.js';
import type { Screen } from '../../modules/screen/screenEntity.js';

export const canAccessScreen = (screenRepository: Repository<Screen>) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { role, theaterIds } = req.auth ?? {};

    if (role === UserRole.ADMIN) {
      return next();
    }

    const screenId = Number(req.body.screenId);
    const screen = await screenRepository.findOne({ where: { id: screenId } });

    if (!screen) {
      return next(createHttpError(404, 'Screen not found'));
    }

    if (role === UserRole.MOVIE_THEATER_OWNER && theaterIds?.includes(screen.theaterId)) {
      return next();
    }

    return next(createHttpError(403, 'You do not own the theater this screen belongs to'));
  };
};

export default canAccessScreen;
