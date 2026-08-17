import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Screen } from '../screen/screenEntity.js';
import { SeatType } from '../../types/index.js';

@Entity({
  name: 'screen_seats',
})
@Unique(['screenId', 'rowLabel', 'seatNumber'])
export class ScreenSeat {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  screenId!: number;

  @ManyToOne(() => Screen, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'screenId' })
  screen!: Screen;

  @Column({ type: 'varchar' })
  rowLabel!: string;

  @Column({ type: 'int' })
  seatNumber!: number;

  @Column({ type: 'enum', enum: SeatType })
  seatType!: string;

  @Column({ type: 'double precision' })
  positionX!: number;

  @Column({ type: 'double precision' })
  positionY!: number;
}
