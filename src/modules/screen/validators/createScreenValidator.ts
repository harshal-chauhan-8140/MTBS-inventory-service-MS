import { checkSchema } from 'express-validator';

export default checkSchema({
  name: {
    trim: true,
    errorMessage: 'name field is required',
    notEmpty: true,
  },
  theaterId: {
    errorMessage: 'theaterId must be a valid id',
    isInt: {
      options: { min: 1 },
    },
  },
  projectionType: {
    isArray: {
      options: { min: 1 },
      errorMessage: 'projectionType must be a non-empty array',
    },
    custom: {
      options: (value: unknown) =>
        Array.isArray(value) && value.every((v) => typeof v === 'string' && v.trim().length > 0),
      errorMessage: 'projectionType must be an array of non-empty strings',
    },
  },
  numberOfSeats: {
    errorMessage: 'numberOfSeats must be a positive integer',
    isInt: {
      options: { min: 1 },
    },
  },
  soundSystem: {
    trim: true,
    errorMessage: 'soundSystem field is required',
    notEmpty: true,
  },
});
