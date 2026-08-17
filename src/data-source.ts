import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from './config/index.js';
import { MovieTheater } from './modules/movieTheater/movieTheaterEntity.js';
import { Screen } from './modules/screen/screenEntity.js';
import { ScreenSeat } from './modules/screenSeat/screenSeatEntity.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.DB_HOST,
  port: Number(config.DB_PORT),
  username: config.DB_USERNAME,
  password: config.DB_PASSWORD,
  database: config.DB_NAME,
  synchronize: true,
  logging: false,
  entities: [MovieTheater, Screen, ScreenSeat],
  migrations: [],
  subscribers: [],
});
