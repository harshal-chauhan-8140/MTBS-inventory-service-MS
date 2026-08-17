import express from 'express';
import { AppDataSource } from '../../data-source.js';
import { Screen } from './screenEntity.js';
import { ScreenService } from './screenService.js';
import { ScreenController } from './screenController.js';
import createScreenValidator from './validators/createScreenValidator.js';
import authenticate from '../../common/middlewares/authenticate.js';
import { canAccess } from '../../common/middlewares/canAccess.js';
import { canAccessTheater } from '../../common/middlewares/canAccessTheater.js';
import { validateRequest } from '../../common/middlewares/validateRequest.js';
import { asyncWrapper } from '../../utils/wrapper.js';
import { UserRole } from '../../types/index.js';

const router = express.Router();

const screenRepository = AppDataSource.getRepository(Screen);
const screenService = new ScreenService(screenRepository);
const screenController = new ScreenController(screenService);

router.post(
  '/',
  authenticate,
  canAccess([UserRole.ADMIN, UserRole.MOVIE_THEATER_OWNER]),
  createScreenValidator,
  validateRequest,
  canAccessTheater,
  asyncWrapper(screenController.create.bind(screenController)),
);

export default router;
