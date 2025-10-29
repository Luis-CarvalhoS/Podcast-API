import { Module, forwardRef } from '@nestjs/common';
import { EpisodesModule } from '../episodes/episodes.module';
import { PodcastsController } from './podcasts.controller';
import { PodcastsService } from './podcasts.service';
import { PodcastsRepository } from './repositories/podcasts.repository';

@Module({
  imports: [forwardRef(() => EpisodesModule)],
  controllers: [PodcastsController],
  providers: [PodcastsService, PodcastsRepository],
  exports: [PodcastsService, PodcastsRepository],
})
export class PodcastsModule {}
