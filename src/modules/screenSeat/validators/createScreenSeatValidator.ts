import { checkSchema } from 'express-validator';
import { SeatType } from '../../../types/index.js';

export default checkSchema({
  screenId: {
    errorMessage: 'screenId must be a valid id',
    isInt: {
      options: { min: 1 },
    },
  },
  rowLabel: {
    trim: true,
    errorMessage: 'rowLabel field is required',
    notEmpty: true,
  },
  seatNumber: {
    errorMessage: 'seatNumber must be a positive integer',
    isInt: {
      options: { min: 1 },
    },
  },
  seatType: {
    trim: true,
    errorMessage: `seatType must be one of: ${Object.values(SeatType).join(', ')}`,
    isIn: {
      options: [Object.values(SeatType)],
    },
  },
  positionX: {
    errorMessage: 'positionX must be a number',
    isFloat: true,
  },
  positionY: {
    errorMessage: 'positionY must be a number',
    isFloat: true,
  },
});
