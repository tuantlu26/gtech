import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('bidv_webhook_logs')
export class BidvWebhookLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column()
  endpoint: string;

  @Column({ type: 'jsonb' })
  requestBody: Record<string, unknown>;

  @Column({ type: 'jsonb' })
  requestHeaders: unknown;
}
