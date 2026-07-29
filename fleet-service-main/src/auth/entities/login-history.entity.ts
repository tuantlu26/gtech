import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';

/**
 * Entity representing user login history records
 */
@Entity('login_history')
export class LoginHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'login_time' })
  loginTime: Date;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ nullable: true })
  device?: string;

  @Column({ nullable: true })
  browser?: string;

  @Column({ name: 'operating_system', nullable: true })
  operatingSystem?: string;

  @Column({ name: 'is_mobile', default: false })
  isMobile: boolean;

  @Column({ nullable: true })
  location?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => BusStationEmployee, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: BusStationEmployee;
}
