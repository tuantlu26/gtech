import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('places')
export class Place {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  parentId: number | null;

  @Index()
  @Column()
  type: string;

  @Index()
  @Column()
  name: string;

  @Column('text')
  tags: string;

  @Column()
  level: number;

  @Index({ unique: true })
  @Column()
  code: string;
}
