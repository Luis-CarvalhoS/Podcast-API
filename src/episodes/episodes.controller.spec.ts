import { Test, TestingModule } from '@nestjs/testing';
import { EpisodesController } from './episodes.controller';
import { EpisodesService } from './episodes.service';
import { PodcastsService } from '../podcasts/podcasts.service';

describe('EpisodesController', () => {
  let controller: EpisodesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EpisodesController],
      providers: [
        { provide: EpisodesService, useValue: {} },
        { provide: PodcastsService, useValue: {} },
      ],
    }).compile();

    controller = module.get(EpisodesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
