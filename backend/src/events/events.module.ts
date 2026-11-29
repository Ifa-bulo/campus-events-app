import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventAuthorizationGuard } from './event-authorization.guard';
@Module({ controllers: [EventsController], providers: [EventsService, EventAuthorizationGuard] })
export class EventsModule {}
