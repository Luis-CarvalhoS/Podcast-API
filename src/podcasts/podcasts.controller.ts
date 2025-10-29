import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Episode } from '../episodes/entities/episode.entity';
import { CreatePodcastDto } from './dto/create-podcast.dto';
import { PodcastQueryDto } from './dto/podcast-query.dto';
import { UpdatePodcastDto } from './dto/update-podcast.dto';
import { Podcast } from './entities/podcast.entity';
import { PodcastsService } from './podcasts.service';

type PodcastDetailResponse = Podcast | (Podcast & { episodes: Episode[] });

@ApiTags('podcasts')
@Controller('podcasts')
export class PodcastsController {
  constructor(private readonly podcastsService: PodcastsService) {}

  @Get()
  @ApiOkResponse({
    description: 'List podcasts',
    schema: {
      example: {
        data: [
          {
            id: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
            title: 'Tech Talks Daily',
            description: 'Daily conversations with tech leaders.',
            coverUrl: 'https://example.com/covers/tech-talks.png',
            createdAt: '2025-01-01T10:00:00.000Z',
            updatedAt: '2025-01-05T12:30:00.000Z',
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
  list(@Query() query: PodcastQueryDto) {
    return this.podcastsService.findAll(query);
  }

  @Get(':id')
  @ApiQuery({
    name: 'include',
    required: false,
    description: 'Comma separated includes (episodes)',
  })
  @ApiOkResponse({
    description: 'Podcast detail',
    schema: {
      example: {
        data: {
          id: 'a3c1d4b5-6789-4abc-def0-1234567890ab',
          title: 'Tech Talks Daily',
          description: 'Daily conversations with tech leaders.',
          coverUrl: 'https://example.com/covers/tech-talks.png',
          createdAt: '2025-01-01T10:00:00.000Z',
          updatedAt: '2025-01-05T12:30:00.000Z',
          episodes: [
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
        },
      },
    },
  })
  detail(
    @Param('id') id: string,
    @Query('include') include?: string | string[],
  ): PodcastDetailResponse {
    const includeEpisodes = this.shouldIncludeEpisodes(include);
    return this.podcastsService.findOne(id, includeEpisodes);
  }

  @Post()
  @ApiCreatedResponse({
    description: 'Podcast created',
    schema: {
      example: {
        data: {
          id: '0f98c6a2-d4b8-41d3-8ab4-1234567890ab',
          title: 'Product Builders',
          description: 'A show about building digital products.',
          coverUrl: 'https://example.com/covers/product-builders.png',
          createdAt: '2025-02-01T10:00:00.000Z',
          updatedAt: '2025-02-01T10:00:00.000Z',
        },
      },
    },
  })
  create(@Body() body: CreatePodcastDto) {
    return this.podcastsService.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({
    description: 'Podcast updated',
    schema: {
      example: {
        data: {
          id: '0f98c6a2-d4b8-41d3-8ab4-1234567890ab',
          title: 'Product Builders',
          description: 'A show about building digital products.',
          coverUrl: 'https://example.com/covers/product-builders.png',
          createdAt: '2025-02-01T10:00:00.000Z',
          updatedAt: '2025-02-04T13:45:00.000Z',
        },
      },
    },
  })
  update(@Param('id') id: string, @Body() body: UpdatePodcastDto) {
    return this.podcastsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Podcast removed' })
  remove(@Param('id') id: string) {
    return this.podcastsService.remove(id);
  }

  private shouldIncludeEpisodes(include?: string | string[]): boolean {
    if (!include) {
      return false;
    }

    const values = Array.isArray(include) ? include : include.split(',');
    return values.some((item) => item.trim().toLowerCase() === 'episodes');
  }
}
