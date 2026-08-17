import * as jwksModule from 'mock-jwks';
import type { JWKSMock } from 'mock-jwks';

type CreateJWKMock = (host: string, path?: string) => JWKSMock;

const jwksExport = jwksModule as unknown as {
  default: CreateJWKMock | { default: CreateJWKMock };
};

// mock-jwks ships CJS; under ESM the default lands one level deeper depending on the loader
export const createJWKMock: CreateJWKMock =
  typeof jwksExport.default === 'function' ? jwksExport.default : jwksExport.default.default;

export const JWKS_HOST = 'http://localhost:5502';
