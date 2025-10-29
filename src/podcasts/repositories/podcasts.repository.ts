import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SeedStorageService } from '../../persistence/seed-storage.service';
import { Podcast } from '../entities/podcast.entity';

@Injectable()
export class PodcastsRepository implements OnModuleInit {
  private readonly items = new Map<string, Podcast>();

  constructor(private readonly storage: SeedStorageService) {}

  async onModuleInit(): Promise<void> {
    const podcasts = await this.storage.getPodcasts();
    podcasts.forEach((podcast) => this.items.set(podcast.id, podcast));
  }

  findAll(): Podcast[] {
    return Array.from(this.items.values()).map((podcast) => ({ ...podcast }));
  }

  findOne(id: string): Podcast | undefined {
    const podcast = this.items.get(id);
    return podcast ? { ...podcast } : undefined;
  }

  async create(payload: Omit<Podcast, 'id'>): Promise<Podcast> {
    const podcast: Podcast = { ...payload, id: randomUUID() };
    this.items.set(podcast.id, podcast);
    await this.persist();
    return { ...podcast };
  }

  async update(id: string, payload: Partial<Podcast>): Promise<Podcast | null> {
    const existing = this.items.get(id);
    if (!existing) {
      return null;
    }

    const updated: Podcast = { ...existing, ...payload };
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

  async replaceAll(podcasts: Podcast[]): Promise<void> {
    this.items.clear();
    podcasts.forEach((podcast) => this.items.set(podcast.id, podcast));
    await this.persist();
  }

  private async persist(): Promise<void> {
    await this.storage.savePodcasts(Array.from(this.items.values()));
  }
}
