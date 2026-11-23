import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { EventsModule } from './events/events.module';
import { LoggerMiddleware } from './common/logger.middleware';


@Module({ imports: [EventsModule] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
