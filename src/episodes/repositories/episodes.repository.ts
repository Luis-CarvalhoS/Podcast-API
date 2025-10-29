import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SeedStorageService } from '../../persistence/seed-storage.service';
import { Episode } from '../entities/episode.entity';

@Injectable()
export class EpisodesRepository implements OnModuleInit {
  private readonly items = new Map<string, Episode>();

  constructor(private readonly storage: SeedStorageService) {}

  async onModuleInit(): Promise<void> {
    const episodes = await this.storage.getEpisodes();
    episodes.forEach((episode) => this.items.set(episode.id, episode));
  }

  findAllByPodcastId(podcastId: string): Episode[] {
    return Array.from(this.items.values())
      .filter((episode) => episode.podcastId === podcastId)
      .map((episode) => ({ ...episode }));
  }

  findOne(id: string): Episode | undefined {
    const episode = this.items.get(id);
    return episode ? { ...episode } : undefined;
  }

  async create(payload: Omit<Episode, 'id'>): Promise<Episode> {
    const episode: Episode = { ...payload, id: randomUUID() };
    this.items.set(episode.id, episode);
    await this.persist();
    return { ...episode };
  }

  async update(id: string, payload: Partial<Episode>): Promise<Episode | null> {
    const existing = this.items.get(id);
    if (!existing) {
      return null;
    }

    const updated: Episode = { ...existing, ...payload };
    this.items.set(id, updated);
    await this.persist();
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const removed = this.items.delete(id);
    if (removed) {
      await this.persist();
    }
    return removed;
  }

  async deleteByPodcastId(podcastId: string): Promise<void> {
    Array.from(this.items.values())
      .filter((episode) => episode.podcastId === podcastId)
      .forEach((episode) => this.items.delete(episode.id));

    await this.persist();
  }

  private async persist(): Promise<void> {
    await this.storage.saveEpisodes(Array.from(this.items.values()));
  }
}
