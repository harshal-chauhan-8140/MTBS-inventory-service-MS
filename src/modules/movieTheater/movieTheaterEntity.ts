import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({
  name: 'movie_theaters',
})
export class MovieTheater {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar' })
  city!: string;

  @Column({ type: 'varchar' })
  state!: string;

  @Column({ type: 'varchar' })
  country!: string;

  @Column({ type: 'double precision' })
  latitude!: number;

  @Column({ type: 'double precision' })
  longitude!: number;

  @Column({ type: 'int' })
  ownerId!: number;
}
