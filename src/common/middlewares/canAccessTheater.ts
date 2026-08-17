import type { Response, NextFunction } from 'express';
import createHttpError from 'http-errors';
import type { AuthRequest } from '../../types/index.js';
import { UserRole } from '../../types/index.js';

export const canAccessTheater = (req: AuthRequest, res: Response, next: NextFunction) => {
  const { role, theaterIds } = req.auth ?? {};
  const theaterId = Number(req.body.theaterId);

  if (
    role === UserRole.ADMIN ||
    (role === UserRole.MOVIE_THEATER_OWNER && theaterIds?.includes(theaterId))
  ) {
    return next();
  }

  return next(createHttpError(403, 'You do not own this theater'));
};

export default canAccessTheater;
