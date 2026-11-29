import {
  Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe,
  Patch, Post, Query, Req, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { EventsService } from './events.service';
import { TimingInterceptor } from '../common/timing.interceptor';
import { EventAuthorizationGuard } from './event-authorization.guard';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';

interface AuthenticatedRequest extends Request { user: AuthenticatedUser; }

@Controller('events')
@UseInterceptors(TimingInterceptor)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('upcoming')
  upcoming(@Req() req: AuthenticatedRequest) { return this.eventsService.upcoming(req.user); }

  @Get('page-check')
  pageCheck(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return { page, message: 'Page received successfully' };
  }

  @Patch(':id/sessions/:sessionId')
  @UseGuards(EventAuthorizationGuard)
  updateSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Body() body: UpdateSessionDto, @Req() req: AuthenticatedRequest) {
    return this.eventsService.updateSession(id, sessionId, body, req.user);
  }

  @Get(':id/sessions/:sessionId')
  findSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.findSession(id, sessionId, req.user);
  }

  @Get(':id/sessions')
  findSessions(@Param('id') id: string, @Req() req: AuthenticatedRequest) { return this.eventsService.findSessions(id, req.user); }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) { return this.eventsService.findOne(id, req.user); }

  @Patch(':id')
  @UseGuards(EventAuthorizationGuard)
  updateEvent(@Param('id') id: string, @Body() body: UpdateEventDto, @Req() req: AuthenticatedRequest) {
    return this.eventsService.updateEvent(id, body, req.user);
  }

  @Delete(':id/sessions/:sessionId')
  @UseGuards(EventAuthorizationGuard)
  deleteSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.deleteSession(id, sessionId, req.user);
  }

  @Delete(':id')
  @UseGuards(EventAuthorizationGuard)
  deleteEvent(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.deleteEvent(id, req.user);
  }

  @Get()
  findAll(@Query() query: FindEventsQueryDto, @Req() req: AuthenticatedRequest) { return this.eventsService.findAll(query, req.user); }

  @Post()
  create(@Body() body: CreateEventDto, @Req() req: AuthenticatedRequest) { return this.eventsService.create(body, req.user); }
}
