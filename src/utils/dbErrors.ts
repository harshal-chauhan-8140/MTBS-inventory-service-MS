import { FOREIGN_KEY_VIOLATION, UNIQUE_VIOLATION } from '../constants/index.js';
import type { DriverError } from '../types/index.js';

const hasErrorCode = (error: unknown, code: string): boolean => {
  const driverError = error as DriverError;
  return driverError?.code === code || driverError?.driverError?.code === code;
};

export const isForeignKeyViolation = (error: unknown): boolean =>
  hasErrorCode(error, FOREIGN_KEY_VIOLATION);

export const isUniqueViolation = (error: unknown): boolean => hasErrorCode(error, UNIQUE_VIOLATION);
