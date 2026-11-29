import {
  Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe,
  Post, Query, UseInterceptors,
} from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { EventsService } from './events.service';
import { TimingInterceptor } from '../common/timing.interceptor';

@Controller('events')
@UseInterceptors(TimingInterceptor)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('upcoming')
  upcoming() { return this.eventsService.upcoming(); }

  @Get('page-check')
  pageCheck(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return { page, message: 'Page received successfully' };
  }

  @Get(':id/sessions/:sessionId')
  findSession(@Param('id') id: string, @Param('sessionId') sessionId: string) {
    return this.eventsService.findSession(id, sessionId);
  }

  @Get(':id/sessions')
  findSessions(@Param('id') id: string) { return this.eventsService.findSessions(id); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.eventsService.findOne(id); }

  @Get()
  findAll(@Query() query: FindEventsQueryDto) { return this.eventsService.findAll(query); }

  @Post()
  create(@Body() body: CreateEventDto) { return this.eventsService.create(body); }
}
