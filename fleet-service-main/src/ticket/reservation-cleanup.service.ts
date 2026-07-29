import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { FleetTicket, TicketStatus } from './entities/fleet-ticket.entity';

@Injectable()
export class ReservationCleanupService {
  private readonly logger = new Logger(ReservationCleanupService.name);

  constructor(
    @InjectRepository(FleetTicket)
    private readonly fleetTicketRepository: Repository<FleetTicket>,
  ) {}

  /**
   * Clean up expired reservations every minute
   * This cron job runs automatically to cancel expired reserved tickets
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async cleanupExpiredReservations(): Promise<void> {
    this.logger.log('Starting expired reservation cleanup...');

    try {
      const now = new Date();

      // Find expired reserved tickets
      const expiredTickets = await this.fleetTicketRepository.find({
        where: {
          status: TicketStatus.RESERVED,
          reserved_until: LessThan(now),
        },
      });

      if (expiredTickets.length > 0) {
        // Update expired tickets to CANCELLED status
        await this.fleetTicketRepository.update(
          {
            status: TicketStatus.RESERVED,
            reserved_until: LessThan(now),
          },
          { status: TicketStatus.CANCELLED },
        );

        this.logger.log(
          `Cleaned up ${expiredTickets.length} expired reservations`,
          {
            expiredCount: expiredTickets.length,
            timestamp: now.toISOString(),
            reservationReferences: [
              ...new Set(
                expiredTickets
                  .map((t) => t.reservation_reference)
                  .filter(Boolean),
              ),
            ],
          },
        );
      } else {
        this.logger.debug('No expired reservations found to clean up');
      }
    } catch (error) {
      this.logger.error('Failed to clean up expired reservations', {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get statistics about current reservations
   */
  async getReservationStats(): Promise<{
    totalReserved: number;
    expiredCount: number;
    activeCount: number;
  }> {
    const now = new Date();

    const [totalReserved, expiredCount] = await Promise.all([
      this.fleetTicketRepository.count({
        where: { status: TicketStatus.RESERVED },
      }),
      this.fleetTicketRepository.count({
        where: {
          status: TicketStatus.RESERVED,
          reserved_until: LessThan(now),
        },
      }),
    ]);

    return {
      totalReserved,
      expiredCount,
      activeCount: totalReserved - expiredCount,
    };
  }

  /**
   * Manually trigger cleanup (for testing or administrative purposes)
   */
  async manualCleanup(): Promise<{
    success: boolean;
    cleanedCount: number;
    message: string;
  }> {
    try {
             const statsBefore = await this.getReservationStats();
       await this.cleanupExpiredReservations();

       const cleanedCount = statsBefore.expiredCount;

      return {
        success: true,
        cleanedCount,
        message: `Successfully cleaned up ${cleanedCount} expired reservations`,
      };
    } catch (error) {
      this.logger.error('Manual cleanup failed', {
        error: error.message,
      });

      return {
        success: false,
        cleanedCount: 0,
        message: `Cleanup failed: ${error.message}`,
      };
    }
  }
}