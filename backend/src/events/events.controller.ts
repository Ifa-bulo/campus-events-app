import {
  Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe,
  Patch, Post, Query, Req, UseGuards, UseInterceptors, UploadedFile,
  BadRequestException, PayloadTooLargeException, Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Request, Response } from 'express';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { EventsService } from './events.service';
import { TimingInterceptor } from '../common/timing.interceptor';
import { EventAuthorizationGuard } from './event-authorization.guard';
import { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { EventsGateway } from './events.gateway';
import { Throttle } from '@nestjs/throttler';

interface AuthenticatedRequest extends Request { user: AuthenticatedUser; }

@Controller('events')
@UseInterceptors(TimingInterceptor)
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  @Get('upcoming')
  upcoming(@Req() req: AuthenticatedRequest) { return this.eventsService.upcoming(req.user); }

  @Get('page-check')
  pageCheck(@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return { page, message: 'Page received successfully' };
  }

  @Patch(':id/sessions/:sessionId')
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard, EventAuthorizationGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  updateSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Body() body: UpdateSessionDto, @Req() req: AuthenticatedRequest) {
    const updated = this.eventsService.updateSession(id, sessionId, body, req.user);
    this.eventsGateway.publishSessionUpdated(id, updated);
    return updated;
  }

  @Get(':id/sessions/:sessionId')
  findSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.findSession(id, sessionId, req.user);
  }

  @Get(':id/sessions')
  findSessions(@Param('id') id: string, @Req() req: AuthenticatedRequest) { return this.eventsService.findSessions(id, req.user); }

  @Get(':id/poster')
  poster(@Param('id') id: string, @Req() req: AuthenticatedRequest, @Res() res: Response) {
    const poster = this.eventsService.getPosterPath(id, req.user);
    res.type(poster.mimeType).sendFile(poster.path);
  }

  @Post(':id/poster')
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard, EventAuthorizationGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      if (!['image/jpeg', 'image/png'].includes(file.mimetype)) {
        return callback(new BadRequestException('Only JPEG and PNG images are allowed'), false);
      }
      callback(null, true);
    },
  }))
  async uploadPoster(@Param('id') id: string, @UploadedFile() file: Express.Multer.File, @Req() req: AuthenticatedRequest) {
    if (!file) throw new BadRequestException('A JPEG or PNG file is required');
    if (file.size > 5 * 1024 * 1024) throw new PayloadTooLargeException('Poster must be 5 MB or smaller');
    return this.eventsService.savePoster(id, file, req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) { return this.eventsService.findOne(id, req.user); }

  @Patch(':id')
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard, EventAuthorizationGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  updateEvent(@Param('id') id: string, @Body() body: UpdateEventDto, @Req() req: AuthenticatedRequest) {
    const updated = this.eventsService.updateEvent(id, body, req.user);
    this.eventsGateway.publishEventUpdated(updated);
    return updated;
  }

  @Delete(':id/sessions/:sessionId')
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard, EventAuthorizationGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  deleteSession(@Param('id') id: string, @Param('sessionId') sessionId: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.deleteSession(id, sessionId, req.user);
  }

  @Delete(':id')
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard, EventAuthorizationGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  deleteEvent(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.deleteEvent(id, req.user);
  }

  @Get()
  findAll(@Query() query: FindEventsQueryDto, @Req() req: AuthenticatedRequest) { return this.eventsService.findAll(query, req.user); }

  @Post()
  @Roles('ADMIN', 'ORGANIZER')
  @UseGuards(RolesGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  create(@Body() body: CreateEventDto, @Req() req: AuthenticatedRequest) { return this.eventsService.create(body, req.user); }
}
