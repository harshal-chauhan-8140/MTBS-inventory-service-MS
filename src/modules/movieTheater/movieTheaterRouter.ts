import express from 'express';
import { AppDataSource } from '../../data-source.js';
import { MovieTheater } from './movieTheaterEntity.js';
import { MovieTheaterService } from './movieTheaterService.js';
import { MovieTheaterController } from './movieTheaterController.js';
import createMovieTheaterValidator from './validators/createMovieTheaterValidator.js';
import authenticate from '../../common/middlewares/authenticate.js';
import { canAccess } from '../../common/middlewares/canAccess.js';
import { validateRequest } from '../../common/middlewares/validateRequest.js';
import { asyncWrapper } from '../../utils/wrapper.js';
import { UserRole } from '../../types/index.js';

const router = express.Router();

const movieTheaterRepository = AppDataSource.getRepository(MovieTheater);
const movieTheaterService = new MovieTheaterService(movieTheaterRepository);
const movieTheaterController = new MovieTheaterController(movieTheaterService);

router.post(
  '/',
  authenticate,
  canAccess([UserRole.ADMIN, UserRole.MOVIE_THEATER_OWNER]),
  createMovieTheaterValidator,
  validateRequest,
  asyncWrapper(movieTheaterController.create.bind(movieTheaterController)),
);

export default router;
