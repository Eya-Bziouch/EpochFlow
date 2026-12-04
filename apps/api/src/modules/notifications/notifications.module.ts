import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { NOTIFICATIONS_QUEUE } from './notifications.constants.js';

/**
 * Notifications, relances et escalades (Nodemailer + Mailpit en dev, jobs temporisés BullMQ).
 * Vide pour l'instant : seule la file est enregistrée.
 */
@Module({
  imports: [BullModule.registerQueue({ name: NOTIFICATIONS_QUEUE })],
  exports: [BullModule],
})
export class NotificationsModule {}
