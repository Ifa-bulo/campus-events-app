import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventAuthorizationGuard } from './event-authorization.guard';
import { EventsGateway } from './events.gateway';
import { RolesGuard } from '../auth/guards/roles.guard';

@Module({
  imports: [AuthModule, UsersModule, MailModule],
  controllers: [EventsController],
  providers: [EventsService, EventAuthorizationGuard, EventsGateway, RolesGuard],
})
export class EventsModule {}
