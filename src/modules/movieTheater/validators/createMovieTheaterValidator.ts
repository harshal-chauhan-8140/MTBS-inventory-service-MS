import { checkSchema } from 'express-validator';

export default checkSchema({
  name: {
    trim: true,
    errorMessage: 'name field is required',
    notEmpty: true,
  },
  city: {
    trim: true,
    errorMessage: 'city field is required',
    notEmpty: true,
  },
  state: {
    trim: true,
    errorMessage: 'state field is required',
    notEmpty: true,
  },
  country: {
    trim: true,
    errorMessage: 'country field is required',
    notEmpty: true,
  },
  'coordinates.latitude': {
    errorMessage: 'coordinates.latitude must be a number between -90 and 90',
    isFloat: {
      options: { min: -90, max: 90 },
    },
  },
  'coordinates.longitude': {
    errorMessage: 'coordinates.longitude must be a number between -180 and 180',
    isFloat: {
      options: { min: -180, max: 180 },
    },
  },
});
