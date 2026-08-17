import type { Request } from 'express';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MOVIE_THEATER_OWNER = 'movie_theater_owner',
}

export interface AuthRequest extends Request {
  auth?: {
    sub: number;
    email: string;
    role: string;
    theaterIds?: number[];
    jti?: string;
  };
}

export interface DriverError {
  code?: string;
  driverError?: { code?: string };
}
