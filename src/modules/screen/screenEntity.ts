import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { MovieTheater } from '../movieTheater/movieTheaterEntity.js';

@Entity({
  name: 'screens',
})
export class Screen {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'int' })
  theaterId!: number;

  @ManyToOne(() => MovieTheater, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'theaterId' })
  theater!: MovieTheater;

  @Column({ type: 'varchar', array: true })
  projectionType!: string[];

  @Column({ type: 'int' })
  numberOfSeats!: number;

  @Column({ type: 'varchar' })
  soundSystem!: string;
}
