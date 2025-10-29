import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  forwardRef,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Episode } from './entities/episode.entity';
import { EpisodesService } from './episodes.service';
import { EpisodeQueryDto } from './dto/episode-query.dto';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { UpdateEpisodeDto } from './dto/update-episode.dto';
import { PodcastsService } from '../podcasts/podcasts.service';

type EpisodeResponse = Episode;

@ApiTags('episodes')
@Controller('podcasts/:podcastId/episodes')
export class EpisodesController {
  constructor(
    private readonly episodesService: EpisodesService,
    @Inject(forwardRef(() => PodcastsService))
    private readonly podcastsService: PodcastsService,
  ) {}

  @Get()
  @ApiQuery({
    name: 'published',
    required: false,
    description: 'Filter by published status (true/false)',
  })
  @ApiOkResponse({
    description: 'List episodes for a podcast',
    schema: {
      example: {
        data: [
          {
            id: 'f1e2d3c4-b5a6-7890-1234-abcdef678901',
            podcastId: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
            title: 'SaaS Metrics 101',
            description: 'Understanding SaaS financial metrics.',
            audioUrl: 'https://example.com/audio/saas-metrics.mp3',
            coverUrl: 'https://example.com/covers/episode01.png',
            durationSeconds: 1860,
            publishedAt: '2025-01-03T08:00:00.000Z',
            createdAt: '2025-01-02T09:00:00.000Z',
            updatedAt: '2025-01-03T08:00:00.000Z',
          },
        ],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          count: 1,
          hasNext: false,
          hasPrevious: false,
        },
      },
    },
  })
  list(@Param('podcastId') podcastId: string, @Query() query: EpisodeQueryDto) {
    this.podcastsService.ensureExists(podcastId);
    return this.episodesService.listByPodcast(podcastId, query);
  }

  @Get(':episodeId')
  @ApiOkResponse({
    description: 'Episode detail',
    schema: {
      example: {
        data: {
          id: 'f1e2d3c4-b5a6-7890-1234-abcdef678901',
          podcastId: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
          title: 'SaaS Metrics 101',
          description: 'Understanding SaaS financial metrics.',
          audioUrl: 'https://example.com/audio/saas-metrics.mp3',
          coverUrl: 'https://example.com/covers/episode01.png',
          durationSeconds: 1860,
          publishedAt: '2025-01-03T08:00:00.000Z',
          createdAt: '2025-01-02T09:00:00.000Z',
          updatedAt: '2025-01-03T08:00:00.000Z',
        },
      },
    },
  })
  detail(
    @Param('podcastId') podcastId: string,
    @Param('episodeId') episodeId: string,
  ): EpisodeResponse {
    this.podcastsService.ensureExists(podcastId);
    return this.episodesService.findOne(podcastId, episodeId);
  }

  @Post()
  @ApiCreatedResponse({
    description: 'Episode created',
    schema: {
      example: {
        data: {
          id: 'b4c3d2e1-f6a5-4321-9abc-def012345678',
          podcastId: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
          title: 'The Product Discovery Process',
          description: 'Live coaching session on discovery.',
          audioUrl: 'https://example.com/audio/discovery.mp3',
          coverUrl: 'https://example.com/covers/episode02.png',
          durationSeconds: 2400,
          publishedAt: '2025-01-10T08:00:00.000Z',
          createdAt: '2025-01-10T08:00:00.000Z',
          updatedAt: '2025-01-10T08:00:00.000Z',
        },
      },
    },
  })
  create(
    @Param('podcastId') podcastId: string,
    @Body() body: CreateEpisodeDto,
  ) {
    this.podcastsService.ensureExists(podcastId);
    return this.episodesService.create(podcastId, body);
  }

  @Patch(':episodeId')
  @ApiOkResponse({
    description: 'Episode updated',
    schema: {
      example: {
        data: {
          id: 'b4c3d2e1-f6a5-4321-9abc-def012345678',
          podcastId: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
          title: 'The Product Discovery Process',
          description: 'Live coaching session on discovery.',
          audioUrl: 'https://example.com/audio/discovery.mp3',
          coverUrl: 'https://example.com/covers/episode02.png',
          durationSeconds: 2400,
          publishedAt: '2025-01-10T08:00:00.000Z',
          createdAt: '2025-01-10T08:00:00.000Z',
          updatedAt: '2025-01-12T11:15:00.000Z',
        },
      },
    },
  })
  update(
    @Param('podcastId') podcastId: string,
    @Param('episodeId') episodeId: string,
    @Body() body: UpdateEpisodeDto,
  ) {
    this.podcastsService.ensureExists(podcastId);
    return this.episodesService.update(podcastId, episodeId, body);
  }

  @Delete(':episodeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Episode removed' })
  remove(
    @Param('podcastId') podcastId: string,
    @Param('episodeId') episodeId: string,
  ) {
    this.podcastsService.ensureExists(podcastId);
    return this.episodesService.remove(podcastId, episodeId);
  }
}
