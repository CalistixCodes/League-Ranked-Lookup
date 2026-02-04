import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { RiotService } from './riot.service';
import { RiotController } from './riot.controller';

@Module({
  imports: [
    HttpModule.register({ timeout: 5000, maxRedirects: 5 }),
    ConfigModule,
  ],
  controllers: [RiotController],
  providers: [RiotService],
  exports: [RiotService],
})
export class RiotModule {}
