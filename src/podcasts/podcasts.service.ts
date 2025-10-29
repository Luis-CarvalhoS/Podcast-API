import {
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { PaginatedResult } from '../common/interfaces/paginated-result';
import { buildPaginatedResult } from '../common/utils/pagination';
import { Episode } from '../episodes/entities/episode.entity';
import { EpisodesService } from '../episodes/episodes.service';
import { CreatePodcastDto } from './dto/create-podcast.dto';
import { PodcastQueryDto } from './dto/podcast-query.dto';
import { UpdatePodcastDto } from './dto/update-podcast.dto';
import { Podcast } from './entities/podcast.entity';
import { PodcastsRepository } from './repositories/podcasts.repository';

interface PodcastWithEpisodes extends Podcast {
  episodes: Episode[];
}

@Injectable()
export class PodcastsService {
  constructor(
    private readonly repository: PodcastsRepository,
    @Inject(forwardRef(() => EpisodesService))
    private readonly episodesService: EpisodesService,
  ) {}

  findAll(query: PodcastQueryDto): PaginatedResult<Podcast> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    const all = this.repository.findAll();
    const filtered = query.q
      ? all.filter(
          (podcast) =>
            this.normalize(podcast.title).includes(this.normalize(query.q!)) ||
            (podcast.description
              ? this.normalize(podcast.description).includes(
                  this.normalize(query.q!),
                )
              : false),
        )
      : all;

    const sorted = filtered.sort(
      (left, right) =>
        new Date(right.updatedAt).getTime() -
        new Date(left.updatedAt).getTime(),
    );

    const items = sorted.slice(offset, offset + limit);

    return buildPaginatedResult({
      items,
      total: filtered.length,
      page,
      limit,
    });
  }

  findOne(id: string, includeEpisodes = false): Podcast | PodcastWithEpisodes {
    const podcast = this.repository.findOne(id);

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    if (!includeEpisodes) {
      return podcast;
    }

    const episodes = this.episodesService.findAllForPodcast(id);
    return { ...podcast, episodes };
  }

  async create(dto: CreatePodcastDto): Promise<Podcast> {
    const now = new Date().toISOString();

    return this.repository.create({
      title: dto.title,
      description: dto.description,
      coverUrl: dto.coverUrl,
      createdAt: now,
      updatedAt: now,
    });
  }

  async update(id: string, dto: UpdatePodcastDto): Promise<Podcast> {
    const podcast = this.repository.findOne(id);

    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }

    const updated = await this.repository.update(id, {
      ...dto,
      updatedAt: new Date().toISOString(),
    });

    if (!updated) {
      throw new NotFoundException('Podcast not found');
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const removed = await this.repository.delete(id);

    if (!removed) {
      throw new NotFoundException('Podcast not found');
    }

    await this.episodesService.removeByPodcast(id);
  }

  ensureExists(id: string): Podcast {
    const podcast = this.repository.findOne(id);
    if (!podcast) {
      throw new NotFoundException('Podcast not found');
    }
    return podcast;
  }

  private normalize(value: string): string {
    return value.trim().toLowerCase();
  }
}
