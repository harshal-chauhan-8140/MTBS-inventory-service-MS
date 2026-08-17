import { FOREIGN_KEY_VIOLATION } from "../constants/index.js";
import type { DriverError } from "../types/index.js";

export const isForeignKeyViolation = (error: unknown): boolean => {
  const driverError = error as DriverError;
  return (
    driverError?.code === FOREIGN_KEY_VIOLATION ||
    driverError?.driverError?.code === FOREIGN_KEY_VIOLATION
  );
};
