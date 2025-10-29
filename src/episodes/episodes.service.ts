import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedResult } from '../common/interfaces/paginated-result';
import { buildPaginatedResult } from '../common/utils/pagination';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { EpisodeQueryDto } from './dto/episode-query.dto';
import { UpdateEpisodeDto } from './dto/update-episode.dto';
import { Episode } from './entities/episode.entity';
import { EpisodesRepository } from './repositories/episodes.repository';

@Injectable()
export class EpisodesService {
  constructor(private readonly repository: EpisodesRepository) {}

  listByPodcast(
    podcastId: string,
    query: EpisodeQueryDto,
  ): PaginatedResult<Episode> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    const allEpisodes = this.repository.findAllByPodcastId(podcastId);
    const filtered =
      query.published === undefined
        ? allEpisodes
        : allEpisodes.filter((episode) =>
            query.published
              ? Boolean(episode.publishedAt)
              : !episode.publishedAt,
          );

    const sorted = filtered.sort((left, right) => {
      const leftDate = this.resolveSortDate(left);
      const rightDate = this.resolveSortDate(right);
      return rightDate - leftDate;
    });

    const items = sorted.slice(offset, offset + limit);

    return buildPaginatedResult({
      items,
      total: filtered.length,
      page,
      limit,
    });
  }

  findOne(podcastId: string, episodeId: string): Episode {
    const episode = this.repository.findOne(episodeId);

    if (!episode || episode.podcastId !== podcastId) {
      throw new NotFoundException('Episode not found');
    }

    return episode;
  }

  async create(podcastId: string, dto: CreateEpisodeDto): Promise<Episode> {
    const now = new Date().toISOString();
    const payload: Omit<Episode, 'id'> = {
      podcastId,
      title: dto.title,
      description: dto.description,
      audioUrl: dto.audioUrl,
      coverUrl: dto.coverUrl,
      durationSeconds: dto.durationSeconds,
      publishedAt: dto.publishedAt,
      createdAt: now,
      updatedAt: now,
    };

    return this.repository.create(payload);
  }

  async update(
    podcastId: string,
    episodeId: string,
    dto: UpdateEpisodeDto,
  ): Promise<Episode> {
    const existing = this.repository.findOne(episodeId);

    if (!existing || existing.podcastId !== podcastId) {
      throw new NotFoundException('Episode not found');
    }

    const updated = await this.repository.update(episodeId, {
      ...dto,
      updatedAt: new Date().toISOString(),
    });

    if (!updated) {
      throw new NotFoundException('Episode not found');
    }

    return updated;
  }

  async remove(podcastId: string, episodeId: string): Promise<void> {
    const existing = this.repository.findOne(episodeId);

    if (!existing || existing.podcastId !== podcastId) {
      throw new NotFoundException('Episode not found');
    }

    await this.repository.delete(episodeId);
  }

  async removeByPodcast(podcastId: string): Promise<void> {
    await this.repository.deleteByPodcastId(podcastId);
  }

  findAllForPodcast(podcastId: string): Episode[] {
    return this.repository.findAllByPodcastId(podcastId);
  }

  private resolveSortDate(episode: Episode): number {
    const reference =
      episode.publishedAt ?? episode.updatedAt ?? episode.createdAt;
    return reference ? new Date(reference).getTime() : 0;
  }
}
