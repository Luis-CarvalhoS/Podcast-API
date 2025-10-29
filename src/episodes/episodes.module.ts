import { Module, forwardRef } from '@nestjs/common';
import { PodcastsModule } from '../podcasts/podcasts.module';
import { EpisodesController } from './episodes.controller';
import { EpisodesService } from './episodes.service';
import { EpisodesRepository } from './repositories/episodes.repository';

@Module({
  imports: [forwardRef(() => PodcastsModule)],
  controllers: [EpisodesController],
  providers: [EpisodesService, EpisodesRepository],
  exports: [EpisodesService],
})
export class EpisodesModule {}
