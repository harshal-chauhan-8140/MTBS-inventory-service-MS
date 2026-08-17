import express from 'express';
import { AppDataSource } from '../../data-source.js';
import { ScreenSeat } from './screenSeatEntity.js';
import { Screen } from '../screen/screenEntity.js';
import { ScreenSeatService } from './screenSeatService.js';
import { ScreenSeatController } from './screenSeatController.js';
import createScreenSeatValidator from './validators/createScreenSeatValidator.js';
import authenticate from '../../common/middlewares/authenticate.js';
import { canAccess } from '../../common/middlewares/canAccess.js';
import { canAccessScreen } from '../../common/middlewares/canAccessScreen.js';
import { validateRequest } from '../../common/middlewares/validateRequest.js';
import { asyncWrapper } from '../../utils/wrapper.js';
import { UserRole } from '../../types/index.js';

const router = express.Router();

const screenSeatRepository = AppDataSource.getRepository(ScreenSeat);
const screenRepository = AppDataSource.getRepository(Screen);
const screenSeatService = new ScreenSeatService(screenSeatRepository);
const screenSeatController = new ScreenSeatController(screenSeatService);

router.post(
  '/',
  authenticate,
  canAccess([UserRole.ADMIN, UserRole.MOVIE_THEATER_OWNER]),
  createScreenSeatValidator,
  validateRequest,
  asyncWrapper(canAccessScreen(screenRepository)),
  asyncWrapper(screenSeatController.create.bind(screenSeatController)),
);

export default router;
